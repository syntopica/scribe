import { countBoundedOccurrences } from './countBoundedOccurrences'
import { listRemovedSpans } from './listRemovedSpans'
import { redactSensitiveText } from './redactSensitiveText'

/**
 * Whether the patterns, which run first, take each copy of `value` in `text`
 * whole or leave it whole for the known-value pass. A copy they cut in two is
 * in neither count, and its other half would stay readable.
 */
export const leavesNoPartOfValue = (text: string, value: string) => {
  const redacted = redactSensitiveText(text).text
  const removed = listRemovedSpans(text, redacted).reduce(
    (total, span) => total + countBoundedOccurrences(span.text, value),
    0,
  )
  return (
    removed + countBoundedOccurrences(redacted, value) >=
    countBoundedOccurrences(text, value)
  )
}
