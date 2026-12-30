import { REDACTED_LINE_BREAK } from './constants/REDACTED_LINE_BREAK'
import { UNTIMED_REDACTION_MIN_LITERAL_LENGTH } from './constants/UNTIMED_REDACTION_MIN_LITERAL_LENGTH'
import { countSharedLineText } from './countSharedLineText'
import { isRedactionOfText } from './isRedactionOfText'
import { plainTextLength } from './plainTextLength'

/**
 * How much `archived` and `text` both show when they are one text redacted by
 * different patterns and `text` shows something `archived` hides, otherwise 0.
 *
 * Newer patterns can hide more in one place, a quote beside a value for
 * instance, and still miss a value the archive hides in another. Compared line
 * by line, and only taken for the same text when both still show most of it.
 */
export const countSharedRedactedText = (
  archived: string,
  text: string,
): number => {
  if (isRedactionOfText(text, archived)) return 0
  const before = archived.split(REDACTED_LINE_BREAK)
  const now = text.split(REDACTED_LINE_BREAK)
  if (before.length !== now.length) return 0
  let shared = 0
  for (const [index, line] of before.entries()) {
    const shown = countSharedLineText(line, now[index] ?? '')
    if (shown === undefined) return 0
    shared += shown
  }
  return shared >= UNTIMED_REDACTION_MIN_LITERAL_LENGTH &&
    shared * 2 >= plainTextLength(archived)
    ? shared
    : 0
}
