import { isRenamedRedaction } from './isRenamedRedaction'
import { plainTextLength } from './plainTextLength'
import type { ConversationEvent } from './types/ConversationEvent'

/**
 * Which archived redacted event each captured one is, by captured id.
 *
 * An event id hashes the text the patterns of its day left, so after a pattern
 * change the same line gets another id. Each archived event is given away once,
 * and the ones with most text around their markers choose first: one that is
 * only a marker fits any event of its time.
 */
export const matchRenamedRedactions = (
  captured: readonly ConversationEvent[],
  redacted: readonly ConversationEvent[],
): Map<string, ConversationEvent> => {
  const matches = new Map<string, ConversationEvent>()
  const lengths = new Map(
    redacted.map((event) => [event.id, plainTextLength(event.text)]),
  )
  for (const archived of redacted.toSorted(
    (a, b) => (lengths.get(b.id) ?? 0) - (lengths.get(a.id) ?? 0),
  )) {
    const event = captured.find(
      (candidate) =>
        !matches.has(candidate.id) && isRenamedRedaction(archived, candidate),
    )
    if (event !== undefined) matches.set(event.id, archived)
  }
  return matches
}
