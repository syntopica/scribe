import { alignRedactedText } from './alignRedactedText'
import { hideRangesInLiteral } from './hideRangesInLiteral'
import { redactSensitiveText } from './redactSensitiveText'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'
import type { RedactedText } from './types/RedactedText'

/**
 * One archived text without what the patterns remove nor, when a redaction
 * supplies them, the values already removed elsewhere in the archive.
 *
 * Both look at the text as it came and what either finds goes. One after the
 * other is not enough: a pattern ends an unquoted password at its first comma,
 * and the rest of a known value is then no longer that value.
 */
export const redactConversationText = (
  text: string,
  redactKnown?: KnownSecretRedactor,
): RedactedText => {
  const patterned = redactSensitiveText(text)
  if (redactKnown === undefined) return patterned
  const known = redactKnown(text)
  if (known.redactions === 0 && patterned.text === text) return patterned
  const hidden =
    known.redactions === 0
      ? patterned.text
      : alignRedactedText(text, patterned.text)
          .map(
            (literal) =>
              literal.marker + hideRangesInLiteral(literal, known.ranges),
          )
          .join('')
  const redactions = patterned.redactions + known.redactions
  if (hidden === text) return { text, redactions: 0 }
  // A marker is an edge: a value glued to one shows only on the next pass.
  const next = redactConversationText(hidden, redactKnown)
  return { text: next.text, redactions: redactions + next.redactions }
}
