import type { ConversationSegmentFooter } from './types/ConversationSegmentFooter'

/** A segment's last line as its footer, or the reason it is not one. */
export const parseConversationSegmentFooter = (
  line: string,
): ConversationSegmentFooter => {
  const footer = JSON.parse(line) as unknown
  if (
    typeof footer !== 'object' ||
    footer === null ||
    !('kind' in footer) ||
    footer.kind !== 'rocket-agents-conversation-segment-footer'
  ) {
    throw new Error('segment does not end with a footer')
  }
  return footer as ConversationSegmentFooter
}
