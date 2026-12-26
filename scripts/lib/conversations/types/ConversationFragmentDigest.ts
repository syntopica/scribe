import type { ConversationRecord } from './ConversationRecord'

/** One fragment without its event bodies: all the reducer keeps of each copy. */
export interface ConversationFragmentDigest {
  hash: string
  record: Omit<ConversationRecord, 'events'>
  eventIds: string[]
}
