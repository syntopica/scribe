import { promises as fs } from 'node:fs'
import { ConversationArchiveState } from './ConversationArchiveState'
import { CONVERSATION_ARCHIVE_STATE_SCHEMA_VERSION } from './constants/CONVERSATION_ARCHIVE_STATE_SCHEMA_VERSION'
import { isConversationStateIntegrityCheckDue } from './isConversationStateIntegrityCheckDue'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { materializeConversations } from './materializeConversations'
import { readConversationArchiveSegment } from './readConversationArchiveSegment'
import type { ConversationArchiveGeneration } from './types/ConversationArchiveGeneration'

/**
 * Bring the disposable state up to the segments on disk, or start it over.
 *
 * Three conditions mean the file is worthless rather than stale: it fails its
 * own integrity check (run at most daily, see
 * CONVERSATION_STATE_INTEGRITY_CHECK_INTERVAL_MS), it was written by a
 * different state schema, or it describes a different generation. In each case it is deleted and rebuilt
 * from the segments, because the segments are the archive and this is only a
 * cache of what they already say.
 *
 * A generation change matters most. After an erasure the archive holds the
 * same conversation ids and different bytes; a state file carried across that
 * boundary would keep answering "already published" for fragments the erasure
 * removed, and the next capture would quietly decline to republish the
 * sanitized ones.
 *
 * It also finishes what an interrupted run left: a conversation whose
 * fragments were stored but not reduced is reduced here and marked for
 * delivery. Once a day it also looks for records reduced from an older set.
 */
export const openConversationArchiveState = async (options: {
  statePath: string
  generation: ConversationArchiveGeneration
  segmentsDirectory: string
}) => {
  const open = () => new ConversationArchiveState(options.statePath)
  let state = open()
  const now = Date.now()
  const checkDue = isConversationStateIntegrityCheckDue(
    state.meta('integrityCheckedAt'),
    now,
  )
  const stale =
    (checkDue && !state.integrityCheck()) ||
    state.meta('schemaVersion') !==
      String(CONVERSATION_ARCHIVE_STATE_SCHEMA_VERSION) ||
    (state.meta('generationId') !== undefined &&
      state.meta('generationId') !== options.generation.generationId)

  // Any stale file is replaced, including one that has ingested nothing: the
  // schema is written by CREATE TABLE IF NOT EXISTS, so a file from an older
  // schema keeps its old columns and fails on the first row that needs a new
  // one. "Rebuilt" is reported only when something was actually thrown away.
  let rebuilt = false
  if (stale) {
    rebuilt = state.counts().segments > 0
    state.close()
    await fs.rm(options.statePath, { force: true })
    state = open()
  }
  state.setMeta(
    'schemaVersion',
    String(CONVERSATION_ARCHIVE_STATE_SCHEMA_VERSION),
  )
  state.setMeta('generationId', options.generation.generationId)
  // A file that just passed the check, or was just started over, is sound.
  if (checkDue || stale) {
    state.setMeta('integrityCheckedAt', new Date(now).toISOString())
  }

  const present = await listConversationArchiveSegments(
    options.segmentsDirectory,
  )
  const touched = new Set<string>()
  let replayed = 0
  for (const sha256 of present) {
    if (state.hasSegment(sha256)) continue
    const segment = await readConversationArchiveSegment({
      segmentsDirectory: options.segmentsDirectory,
      sha256,
      generation: options.generation,
    })
    for (const id of state.addSegment({
      sha256,
      entries: segment.entries,
      createdAt: segment.header.createdAt,
    })) {
      touched.add(id)
    }
    replayed++
  }
  for (const id of state.unreducedConversationIds()) touched.add(id)
  const reductionsDue = isConversationStateIntegrityCheckDue(
    state.meta('reductionsCheckedAt'),
    now,
  )
  if (reductionsDue) {
    for (const id of state.outdatedConversationIds()) touched.add(id)
  }
  // Atrium has not been handed what any of these changed: a segment replayed
  // here came from a sync, a seed or a capture whose state was lost. Marked
  // before the reduction, so an interruption cannot lose the delivery.
  state.markPending([...touched])
  materializeConversations(state, touched)
  if (reductionsDue) {
    state.setMeta('reductionsCheckedAt', new Date(now).toISOString())
  }
  return { state, replayed, rebuilt, touched: [...touched] }
}
