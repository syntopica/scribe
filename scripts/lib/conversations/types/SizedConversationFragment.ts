import type { ConversationRecord } from './ConversationRecord'

/** A fragment beside the length of the JSON line it was read from. */
export interface SizedConversationFragment {
  record: ConversationRecord
  characters: number
}
