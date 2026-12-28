import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { backupConversationArchive } from './backupConversationArchive'
import { IMPORT_DIRECTORY_PREFIX } from './constants/IMPORT_DIRECTORY_PREFIX'
import { ConversationArchiveChangedError } from './ConversationArchiveChangedError'
import { ConversationCaptureStore } from './ConversationCaptureStore'
import { loadConversationExportStore } from './loadConversationExportStore'
import { pruneConversationArchiveBackups } from './pruneConversationArchiveBackups'
import { readArchiveRevision } from './readArchiveRevision'
import { removeAbandonedArchiveTemporaries } from './removeAbandonedArchiveTemporaries'
import { removeAbandonedImportDirectories } from './removeAbandonedImportDirectories'
import type { ConversationImportResult } from './types/ConversationImportResult'
import { withArchiveWriteLock } from './withArchiveWriteLock'
import { writeConversationExportFromStore } from './writeConversationExportFromStore'
import { writeImportOwnerMarker } from './writeImportOwnerMarker'

export const importConversationExport = async (options: {
  input: string
  archive: string
  apply: boolean
  now?: Date
  migrationFrozen?: boolean
  /** Where the backup goes and is pruned; beside the archive when unset. */
  backupDirectory?: string
}): Promise<ConversationImportResult> => {
  // Before this run's own directory exists, so it can never be a candidate.
  await removeAbandonedImportDirectories()
  const directory = await mkdtemp(join(tmpdir(), IMPORT_DIRECTORY_PREFIX))
  await writeImportOwnerMarker(directory)
  const store = new ConversationCaptureStore(join(directory, 'capture.sqlite'))
  // What either side had to leave out is still missing from the merge. Written
  // back as complete, the archive would let a reader delete those conversations.
  const skipped = new Set<string>()
  // How many skips the archive already declares; unset when there is none yet.
  let archivedSkips: number | undefined
  try {
    // Captured before the merge and verified after it. An import reads the
    // archive, merges for as long as that takes, then writes the result back;
    // without this, a second writer finishing in between has its conversations
    // replaced by this one's older view, and nothing says so.
    const mergedFrom = await readArchiveRevision(options.archive)
    try {
      const existing = await loadConversationExportStore(options.archive, store)
      if (existing.errors.length > 0) {
        return {
          ok: false,
          applied: false,
          added: 0,
          duplicates: 0,
          updated: 0,
          total: 0,
          archive: options.archive,
          errors: existing.errors.map((error) => `existing archive: ${error}`),
        }
      }
      for (const entry of existing.manifest?.skipped ?? []) skipped.add(entry)
      archivedSkips = skipped.size
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }

    const changes = { added: 0, duplicate: 0, updated: 0 }
    const incoming = await loadConversationExportStore(
      options.input,
      store,
      changes,
    )
    if (incoming.errors.length > 0) {
      return {
        ok: false,
        applied: false,
        added: 0,
        duplicates: 0,
        updated: 0,
        total: 0,
        archive: options.archive,
        errors: incoming.errors,
      }
    }
    for (const entry of incoming.manifest?.skipped ?? []) skipped.add(entry)

    let backup: string | undefined
    let prunedBackups: string[] = []
    let removedTemporaries: string[] = []
    // Publishing an unchanged archive would back up the same content again and
    // prune the one backup that still holds the generation before it.
    const unchanged =
      changes.added === 0 &&
      changes.updated === 0 &&
      skipped.size === archivedSkips
    if (options.apply && !unchanged) {
      await withArchiveWriteLock(
        options.archive,
        async () => {
          // Under the write lock, so the only writers left to find are dead
          // ones; a temporary whose process is gone will never be renamed.
          removedTemporaries = await removeAbandonedArchiveTemporaries(
            options.archive,
          )
          if ((await readArchiveRevision(options.archive)) !== mergedFrom)
            throw new ConversationArchiveChangedError(options.archive)
          backup = await backupConversationArchive(
            options.archive,
            options.now ?? new Date(),
            options.backupDirectory,
          )
          await writeConversationExportFromStore(
            store,
            options.archive,
            options.now,
            [...skipped],
            // Writing the replacement takes as long as the merge did, so the
            // check above has aged by a whole publication before the rename.
            // Take it again against the archive as it is now.
            async () => {
              if ((await readArchiveRevision(options.archive)) !== mergedFrom)
                throw new ConversationArchiveChangedError(options.archive)
            },
          )
          // The archive is replaced, so the copy taken above is the previous
          // generation and every older backup is surplus. Pruned only after the
          // rename: a failed write leaves all of them in place.
          if (backup !== undefined)
            prunedBackups = await pruneConversationArchiveBackups(
              options.archive,
              backup,
              options.backupDirectory,
            )
        },
        options.migrationFrozen,
      )
    }
    return {
      ok: true,
      applied: options.apply,
      added: changes.added,
      duplicates: changes.duplicate,
      updated: changes.updated,
      total: store.count(),
      archive: options.archive,
      ...(backup === undefined ? {} : { backup }),
      ...(prunedBackups.length === 0 ? {} : { prunedBackups }),
      ...(removedTemporaries.length === 0 ? {} : { removedTemporaries }),
      errors: [],
    }
  } finally {
    store.close()
    await rm(directory, { recursive: true, force: true })
  }
}
