import { constants, promises as fs } from 'node:fs'
import { join } from 'node:path'

/**
 * Copy one published segment under its own name, durably.
 *
 * A clone where the file system has them, so an unchanged segment costs neither
 * time nor space; a plain copy elsewhere. Never a link: two generations must
 * not share the bytes one of them is the rollback for.
 */
export const copyConversationSegment = async (
  from: string,
  to: string,
  sha256: string,
) => {
  const path = join(to, `s_${sha256}.jsonl`)
  await fs.copyFile(
    join(from, `s_${sha256}.jsonl`),
    path,
    constants.COPYFILE_FICLONE,
  )
  const handle = await fs.open(path, 'r')
  try {
    await handle.sync()
  } finally {
    await handle.close()
  }
}
