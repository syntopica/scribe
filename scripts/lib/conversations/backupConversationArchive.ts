import { promises as fs } from 'node:fs'
import { dirname } from 'node:path'
import { cloneArchiveFile } from './cloneArchiveFile'
import { conversationArchiveBackupPrefix } from './conversationArchiveBackupPrefix'

/**
 * Copy the archive to `<archive>.backup-<stamp>`, beside it or, when
 * `backupDirectory` is given, in that directory (created if missing), under
 * the name `conversationArchiveBackupPrefix` gives it. The
 * copy is never a rename, so a directory on another volume stays correct.
 */
export const backupConversationArchive = async (
  archive: string,
  now: Date,
  backupDirectory?: string,
) => {
  try {
    await fs.access(archive)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
    throw error
  }

  const stamp = now.toISOString().replaceAll(/[:.]/gu, '-')
  const backup = `${conversationArchiveBackupPrefix(archive, backupDirectory)}${stamp}`
  await fs.mkdir(dirname(backup), { recursive: true })
  await cloneArchiveFile(archive, backup)
  await fs.chmod(backup, 0o600)
  return backup
}
