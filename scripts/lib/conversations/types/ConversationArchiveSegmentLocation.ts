import type { ConversationArchiveGeneration } from './ConversationArchiveGeneration'

/** One published segment, and the generation it is read through. */
export interface ConversationArchiveSegmentLocation {
  segmentsDirectory: string
  sha256: string
  generation: ConversationArchiveGeneration
}
