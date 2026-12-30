import { countSharedPlainText } from './countSharedPlainText'
import { isRedactionOfText } from './isRedactionOfText'
import { plainTextLength } from './plainTextLength'

/**
 * How much two redactions of one line both show, or undefined when they are
 * not of one line. Most lines are equal or hide more on one side only, which
 * needs no alignment.
 */
export const countSharedLineText = (
  line: string,
  other: string,
): number | undefined => {
  if (line === other || isRedactionOfText(line, other))
    return plainTextLength(line)
  if (isRedactionOfText(other, line)) return plainTextLength(other)
  return countSharedPlainText(line, other)
}
