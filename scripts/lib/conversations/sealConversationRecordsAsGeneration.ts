import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createWriteStream, promises as fs } from 'node:fs'
import { join } from 'node:path'
import { CONVERSATION_BASE_GENERATION_ID } from './constants/CONVERSATION_BASE_GENERATION_ID'
import { MAX_CONVERSATION_SEALED_SEGMENT_CHARACTERS } from './constants/MAX_CONVERSATION_SEALED_SEGMENT_CHARACTERS'
import { MAX_CONVERSATION_SEGMENT_LINE_BYTES } from './constants/MAX_CONVERSATION_SEGMENT_LINE_BYTES'
import { conversationFragmentBucketIndex } from './conversationFragmentBucketIndex'
import { forEachLfLine } from './forEachLfLine'
import { hashConversationFragment } from './hashConversationFragment'
import { sealConversationArchiveGeneration } from './sealConversationArchiveGeneration'
import { serializeConversationSegment } from './serializeConversationSegment'
import { splitConversationFragmentsBySize } from './splitConversationFragmentsBySize'
import type { ConversationRecord } from './types/ConversationRecord'
import type { SealConversationRecordsAsGenerationOptions } from './types/SealConversationRecordsAsGenerationOptions'
import type { SizedConversationFragment } from './types/SizedConversationFragment'

/**
 * Seal a stream of fragments as the chunked base of a new, unselected generation.
 *
 * Fragments are spread over bucket files by hash and read back one bucket at a
 * time, so peak memory follows one segment rather than the corpus. Bucketing by
 * fragment hash also sends every copy of one fragment to the same bucket, where
 * the segment serializer folds them into one entry and unions their hosts. A
 * bucket too large for one segment is sealed as several.
 *
 * The generation is sealed, not selected: the caller decides when the archive
 * switches to it.
 */
export const sealConversationRecordsAsGeneration = async (
  options: SealConversationRecordsAsGenerationOptions,
) => {
  const scratch = join(options.root, `.seal-${randomUUID()}`)
  await fs.mkdir(scratch, { recursive: true, mode: 0o700 })

  try {
    const paths = Array.from({ length: options.buckets }, (_, index) =>
      join(scratch, `bucket-${String(index).padStart(3, '0')}.jsonl`),
    )
    const streams = paths.map((path) =>
      createWriteStream(path, { mode: 0o600 }),
    )
    for await (const record of options.records) {
      const index = conversationFragmentBucketIndex(
        hashConversationFragment(record),
        options.buckets,
      )
      const stream = streams[index]
      if (stream === undefined) throw new Error('bucket stream is missing')
      // Waiting for the disk keeps unwritten records out of memory.
      if (!stream.write(`${JSON.stringify(record)}\n`))
        await once(stream, 'drain')
    }
    for (const stream of streams) {
      await new Promise<void>((resolve, reject) => {
        stream.once('error', reject)
        stream.end(() => {
          resolve()
        })
      })
    }

    return await sealConversationArchiveGeneration({
      root: options.root,
      createdAt: options.createdAt,
      ...(options.parentGenerationId === undefined
        ? {}
        : { parentGenerationId: options.parentGenerationId }),
      baseSegments: (async function* () {
        for (const [index, path] of paths.entries()) {
          options.report?.(
            `seal: bucket ${String(index + 1)}/${String(paths.length)}`,
          )
          const fragments: SizedConversationFragment[] = []
          await forEachLfLine(
            path,
            (line) => {
              if (line.length === 0) return
              fragments.push({
                record: JSON.parse(line) as ConversationRecord,
                characters: line.length,
              })
            },
            undefined,
            // A spooled record may be as large as the segment line it came from.
            MAX_CONVERSATION_SEGMENT_LINE_BYTES,
          )
          // Keeping read buckets would need disk for a second copy of the corpus.
          await fs.rm(path)
          if (fragments.length === 0) continue
          for (const group of splitConversationFragmentsBySize(
            fragments,
            options.segmentCharacters ??
              MAX_CONVERSATION_SEALED_SEGMENT_CHARACTERS,
          ))
            yield serializeConversationSegment({
              fragments: group,
              generationId: CONVERSATION_BASE_GENERATION_ID,
              createdAt: options.createdAt,
            })
        }
      })(),
    })
  } finally {
    await fs.rm(scratch, { recursive: true, force: true })
  }
}
