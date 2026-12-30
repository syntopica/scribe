import { REDACTED_LINE_BREAK } from './constants/REDACTED_LINE_BREAK'
import { UNTIMED_REDACTION_MIN_LITERAL_LENGTH } from './constants/UNTIMED_REDACTION_MIN_LITERAL_LENGTH'
import { countSharedLineText } from './countSharedLineText'
import { isRedactionOfText } from './isRedactionOfText'
import { plainTextLength } from './plainTextLength'

/**
 * Whether `text` shows something `archived` hides, both being the same text
 * redacted by different patterns.
 *
 * Newer patterns can hide more in one place, a quote beside a value for
 * instance, and still miss a value the archive hides in another. Compared line
 * by line, and only taken for the same text when both still show most of it.
 */
export const isRedactionOfSameText = (archived: string, text: string) => {
  if (isRedactionOfText(text, archived)) return false
  const before = archived.split(REDACTED_LINE_BREAK)
  const now = text.split(REDACTED_LINE_BREAK)
  if (before.length !== now.length) return false
  let shared = 0
  for (const [index, line] of before.entries()) {
    const shown = countSharedLineText(line, now[index] ?? '')
    if (shown === undefined) return false
    shared += shown
  }
  return (
    shared >= UNTIMED_REDACTION_MIN_LITERAL_LENGTH &&
    shared * 2 >= plainTextLength(archived)
  )
}
