import { canBeRenamedRedaction } from './canBeRenamedRedaction'
import type { ConversationEvent } from './types/ConversationEvent'

/** The event that fits `archived` best, the first of equals, or undefined. */
export const findRenamedRedaction = (
  archived: ConversationEvent,
  events: readonly ConversationEvent[],
  score: (archived: string, text: string) => number,
): ConversationEvent | undefined => {
  let best = 0
  let found: ConversationEvent | undefined
  for (const event of events) {
    if (!canBeRenamedRedaction(archived, event)) continue
    const points = score(archived.text, event.text)
    if (points > best) {
      best = points
      found = event
    }
  }
  return found
}
