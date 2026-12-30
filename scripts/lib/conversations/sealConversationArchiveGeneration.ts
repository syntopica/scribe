import { publishConversationSegment } from './publishConversationSegment'
import { sealStagedConversationGeneration } from './sealStagedConversationGeneration'
import { streamConversationSegmentTexts } from './streamConversationSegmentTexts'
import type { SealConversationArchiveGenerationOptions } from './types/SealConversationArchiveGenerationOptions'

/**
 * Seal base segments given as texts into a generation, without selecting it.
 *
 * They arrive as an async iterable rather than an array because the corpus this
 * migrates is several gigabytes; the caller streams them and only one segment
 * is in memory at a time.
 */
export const sealConversationArchiveGeneration = async ({
  baseSegments,
  ...options
}: SealConversationArchiveGenerationOptions) =>
  sealStagedConversationGeneration({
    ...options,
    stage: async (segmentsDirectory) => {
      const hashes: string[] = []
      for await (const text of streamConversationSegmentTexts(baseSegments)) {
        const { sha256 } = await publishConversationSegment({
          segmentsDirectory,
          text,
        })
        hashes.push(sha256)
      }
      return hashes
    },
  })
