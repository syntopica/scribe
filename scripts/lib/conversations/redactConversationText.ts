import { cutsKnownSecret } from './cutsKnownSecret'
import { redactSensitiveText } from './redactSensitiveText'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'
import type { RedactedText } from './types/RedactedText'

/**
 * One archived text through the pattern redactor, then through the values
 * already removed elsewhere in the archive when a redaction supplies them.
 *
 * An unquoted password ends for a pattern at its first comma, so a known value
 * holding one would lose its head and keep its tail: such a text goes through
 * the known values first.
 */
export const redactConversationText = (
  text: string,
  redactKnown?: KnownSecretRedactor,
): RedactedText => {
  const patterned = redactSensitiveText(text)
  if (redactKnown === undefined) return patterned
  const known = redactKnown(patterned.text)
  if (!cutsKnownSecret(text, patterned.text, redactKnown))
    return {
      text: known.text,
      redactions: patterned.redactions + known.redactions,
    }
  const whole = redactKnown(text)
  const rest = redactSensitiveText(whole.text)
  return { text: rest.text, redactions: whole.redactions + rest.redactions }
}
