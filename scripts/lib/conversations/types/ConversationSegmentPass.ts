import type { ConversationArchiveGeneration } from './ConversationArchiveGeneration'

/** One pass over a generation's segments, spread over worker threads. */
export interface ConversationSegmentPass {
  segmentsDirectory: string
  segmentSha256: readonly string[]
  generation: ConversationArchiveGeneration
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
}
