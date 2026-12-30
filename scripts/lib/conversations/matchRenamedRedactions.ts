import { countSharedRedactedText } from './countSharedRedactedText'
import { findRenamedRedaction } from './findRenamedRedaction'
import { plainTextLength } from './plainTextLength'
import { scoreRedactionOfText } from './scoreRedactionOfText'
import type { ConversationEvent } from './types/ConversationEvent'

/**
 * Which archived redacted event each captured one is, by captured id.
 *
 * An event id hashes the text the patterns of its day left, so after a pattern
 * change the same line gets another id. Each archived event is given away once,
 * and the ones with most text around their markers choose first: one that is
 * only a marker fits any event of its time. Events that only show more than the
 * archive are given away before any where each side hides something else: that
 * comparison is looser and must not take an event from its exact match.
 */
export const matchRenamedRedactions = (
  captured: readonly ConversationEvent[],
  redacted: readonly ConversationEvent[],
): Map<string, ConversationEvent> => {
  const lengths = new Map(
    redacted.map((event) => [event.id, plainTextLength(event.text)]),
  )
  const matches = new Map<string, ConversationEvent>()
  let left = redacted.toSorted(
    (a, b) => (lengths.get(b.id) ?? 0) - (lengths.get(a.id) ?? 0),
  )
  for (const score of [scoreRedactionOfText, countSharedRedactedText]) {
    left = left.filter((archived) => {
      const event = findRenamedRedaction(
        archived,
        captured.filter(({ id }) => !matches.has(id)),
        score,
      )
      if (event !== undefined) matches.set(event.id, archived)
      return event === undefined
    })
  }
  return matches
}
