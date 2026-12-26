import { REDACTION_PASS_LIMIT } from './constants/REDACTION_PASS_LIMIT'
import { redactSensitiveTextOnce } from './redactSensitiveTextOnce'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace keys, assigned secrets and known token shapes by their markers, until
 * a pass changes nothing.
 *
 * A marker is an edge: a token glued to one just hidden shows only on the next
 * pass, and redacting an archived text again must not change it.
 * shortcut: one unbroken token of about 10 MB overflows the regex stack and
 * throws, as it always did, so nothing is archived unredacted; match in chunks
 * if a capture ever stops on it.
 */
export const redactSensitiveText = (input: string): RedactedText => {
  let text = input
  let redactions = 0
  for (let pass = 0; pass < REDACTION_PASS_LIMIT; pass++) {
    const result = redactSensitiveTextOnce(text)
    if (result.text === text) break
    text = result.text
    redactions += result.redactions
  }
  return { text, redactions }
}
