import { MAX_CONVERSATION_RECORD_BYTES } from './MAX_CONVERSATION_RECORD_BYTES'

// A segment line is one record plus its ids, hash and hosts, which take far
// less than the extra MiB.
export const MAX_CONVERSATION_SEGMENT_LINE_BYTES =
  MAX_CONVERSATION_RECORD_BYTES + 1024 * 1024
