import type { ConversationRecord } from './ConversationRecord'

/** A fragment stream to seal as a new generation's chunked base. */
export interface SealConversationRecordsAsGenerationOptions {
  root: string
  records: AsyncIterable<ConversationRecord>
  createdAt: string
  buckets: number
  /** Defaults to the largest text one segment may safely hold. */
  segmentCharacters?: number
  parentGenerationId?: string
  /** Receives one progress line per sealed bucket. */
  report?: ((line: string) => void) | undefined
}
