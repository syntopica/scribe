import type { ConversationSegmentHeader } from './types/ConversationSegmentHeader'

/** A segment's first line as its header, or the reason it is not one. */
export const parseConversationSegmentHeader = (
  line: string,
): ConversationSegmentHeader => {
  const header = JSON.parse(line) as unknown
  if (
    typeof header !== 'object' ||
    header === null ||
    !('kind' in header) ||
    header.kind !== 'rocket-agents-conversation-segment'
  ) {
    throw new Error('segment header is not a conversation segment')
  }
  return header as ConversationSegmentHeader
}
