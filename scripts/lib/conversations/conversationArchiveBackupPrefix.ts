import { createHash } from 'node:crypto'
import { basename, dirname, join, resolve } from 'node:path'

/**
 * Where an archive's backups go, up to the stamp. Beside the archive its name
 * is enough; in another directory two archives may share a name, so the prefix
 * also carries a digest of the archive's path.
 */
export const conversationArchiveBackupPrefix = (
  archive: string,
  backupDirectory?: string,
) => {
  const home = resolve(dirname(archive))
  const directory = backupDirectory ?? dirname(archive)
  const digest =
    resolve(directory) === home
      ? ''
      : `.${createHash('sha256').update(home).digest('hex').slice(0, 12)}`
  return join(directory, `${basename(archive)}${digest}.backup-`)
}
