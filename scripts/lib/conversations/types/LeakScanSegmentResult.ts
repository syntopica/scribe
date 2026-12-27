import type { ConversationFieldLeak } from './ConversationFieldLeak'

/** The leaking fields of one segment. */
export interface LeakScanSegmentResult {
  containing: ConversationFieldLeak[]
  unredactable: ConversationFieldLeak[]
}
