import { CONVERSATION_BASE_GENERATION_ID } from './constants/CONVERSATION_BASE_GENERATION_ID'
import type { ConversationArchiveGeneration } from './types/ConversationArchiveGeneration'
import type { ConversationSegmentHeader } from './types/ConversationSegmentHeader'

/**
 * The anti-resurrection barrier: a segment's header must name this generation,
 * or the base sentinel with the generation vouching for that segment. A peer
 * that still holds the pre-erasure generation copies segments whose header
 * names the old id, and this is where they stop.
 */
export const assertConversationSegmentGeneration = (
  header: ConversationSegmentHeader,
  sha256: string,
  generation: ConversationArchiveGeneration,
) => {
  if (header.generationId === CONVERSATION_BASE_GENERATION_ID) {
    if (!generation.baseSegmentSha256.includes(sha256)) {
      throw new Error(`base segment ${sha256} is not named by this generation`)
    }
  } else if (header.generationId !== generation.generationId) {
    throw new Error(
      `segment ${sha256} belongs to generation ${header.generationId}`,
    )
  }
}
