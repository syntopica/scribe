import { createConversationFragment } from './createConversationFragment'

/** Six different fragments of a little over 1,000 characters each. */
export const LARGE_CONVERSATION_FRAGMENTS = Array.from(
  { length: 6 },
  (_unused, index) =>
    createConversationFragment({
      id: `large-${String(index)}`,
      events: 1,
      title: 'x'.repeat(1000),
    }),
)
