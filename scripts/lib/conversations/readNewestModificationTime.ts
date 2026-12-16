import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * The latest modification time, in milliseconds, of a directory and the
 * entries directly inside it. Writing to a SQLite store changes its files and
 * not the directory, so the directory's own time says little about its use.
 * An entry that cannot be read throws, and the caller keeps the directory.
 */
export const readNewestModificationTime = async (directory: string) => {
  const names = await readdir(directory)
  const stats = await Promise.all(
    [directory, ...names.map((name) => join(directory, name))].map((path) =>
      stat(path),
    ),
  )
  return Math.max(...stats.map(({ mtimeMs }) => mtimeMs))
}
