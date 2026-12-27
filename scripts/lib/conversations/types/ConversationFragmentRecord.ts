import type { ConversationRecord } from './ConversationRecord'

/** A record and the hash of the fragment it came from. */
export interface ConversationFragmentRecord {
  fragmentSha256: string
  record: ConversationRecord
}
