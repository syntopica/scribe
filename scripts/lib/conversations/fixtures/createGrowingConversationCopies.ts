import type { ConversationRecord } from '../types/ConversationRecord'
import { createConversationFragment } from './createConversationFragment'

/**
 * The copies a session leaves while it grows: one more event in each, every
 * event padded to `characters`. Round-tripped through JSON, as the state reads
 * them, so no two copies share a string.
 */
export const createGrowingConversationCopies = function* (
  copies: number,
  characters: number,
): Generator<ConversationRecord> {
  for (let events = 1; events <= copies; events += 1) {
    const fragment = createConversationFragment({ id: 'c', events })
    yield JSON.parse(
      JSON.stringify({
        ...fragment,
        events: fragment.events.map((event) => ({
          ...event,
          text: event.text.padEnd(characters, '.'),
        })),
      }),
    ) as ConversationRecord
  }
}
