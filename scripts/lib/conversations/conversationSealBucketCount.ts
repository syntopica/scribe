import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { CONVERSATION_SEGMENT_BYTE_LIMIT } from './constants/CONVERSATION_SEGMENT_BYTE_LIMIT'

/**
 * How many buckets a rewrite seals a corpus into.
 *
 * A bucket becomes one segment held as one string, which V8 caps near 512 MiB,
 * and one record can be over 100 MiB. So a bucket averages at most the capture
 * segment limit, and a corpus under 32 of those still seals into 32.
 */
export const conversationSealBucketCount = async (
  segmentsDirectory: string,
  segmentSha256: readonly string[],
) => {
  let bytes = 0
  for (const sha256 of segmentSha256)
    bytes += (await fs.stat(join(segmentsDirectory, `s_${sha256}.jsonl`))).size
  return Math.max(32, Math.ceil(bytes / CONVERSATION_SEGMENT_BYTE_LIMIT))
}
