import { REMOVED_SPAN_LABEL_LENGTH } from './constants/REMOVED_SPAN_LABEL_LENGTH'
import { trimConversationQuotes } from './trimConversationQuotes'
import type { RemovedSpan } from './types/RemovedSpan'

/**
 * The stretches of `original` the redactor replaced to produce `redacted`.
 *
 * The redacted text is the original with some spans swapped for
 * `[REDACTED:...]` markers, so the literal text between markers is found in
 * the original in order and what lies between is what was removed.
 *
 * Each span is the bare value: a quoted password's span starts at its opening
 * quote, and a bare copy elsewhere must still be found.
 */
export const listRemovedSpans = (
  original: string,
  redacted: string,
): RemovedSpan[] => {
  // Splitting on a pattern with one group alternates literal text and kind.
  const parts = redacted.split(/\[REDACTED:([a-z-]+)\]/u)
  const spans: RemovedSpan[] = []
  let position = (parts[0] ?? '').length
  for (let index = 1; index < parts.length; index += 2) {
    const next = parts[index + 1] ?? ''
    const end =
      index + 2 >= parts.length
        ? original.length - next.length
        : original.indexOf(next, position)
    spans.push({
      kind: parts[index] ?? '',
      text: trimConversationQuotes(original.slice(position, end).trim()).trim(),
      before: original.slice(
        Math.max(0, position - REMOVED_SPAN_LABEL_LENGTH),
        position,
      ),
    })
    position = end + next.length
  }
  return spans
}
