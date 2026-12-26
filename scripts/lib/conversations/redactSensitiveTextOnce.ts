import { applyRedactionRules } from './applyRedactionRules'
import { LITERAL_ESCAPE_MARK } from './constants/LITERAL_ESCAPE_MARK'
import { LITERAL_ESCAPE_PATTERN } from './constants/LITERAL_ESCAPE_PATTERN'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace keys, assigned secrets and known token shapes by their markers.
 *
 * A literal `\n`, `\t` or `\r` also starts a name, a flag or a command. A first
 * pass marks an edge there; the second reads the text as written, where
 * `\token` is `token`.
 * shortcut: a text that already holds the mark, a Unicode noncharacter, gets
 * only the second pass; choose a mark per text if one ever appears.
 */
export const redactSensitiveTextOnce = (input: string): RedactedText => {
  const marked = input.includes(LITERAL_ESCAPE_MARK)
    ? input
    : input.replaceAll(LITERAL_ESCAPE_PATTERN, `$&${LITERAL_ESCAPE_MARK}`)
  if (marked === input) return applyRedactionRules(input)
  const first = applyRedactionRules(marked)
  const second = applyRedactionRules(
    first.text.replaceAll(LITERAL_ESCAPE_MARK, ''),
  )
  return {
    text: second.text,
    redactions: first.redactions + second.redactions,
  }
}
