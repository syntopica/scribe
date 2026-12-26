import { NAMED_VALUE_PATTERN } from './constants/NAMED_VALUE_PATTERN'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { isNamedValueSecret } from './isNamedValueSecret'
import { isUpperCaseText } from './isUpperCaseText'
import { redactedValueEnd } from './redactedValueEnd'
import type { NamedAssignment } from './types/NamedAssignment'

/** Where the value of a named assignment ends, or `undefined` when it stays. */
export const namedSecretEnd = (
  line: string,
  { label, separator, quote, start }: NamedAssignment,
) => {
  const isVariable =
    separator === '=' && isUpperCaseText(label.split(' ').at(-1) ?? '')
  // `export NAME=v,w` is read first as the environment rule reads `NAME=v,w`.
  const patterns = isVariable
    ? [UNQUOTED_VALUE_PATTERN, NAMED_VALUE_PATTERN]
    : [NAMED_VALUE_PATTERN]
  for (const unquoted of patterns) {
    const end = redactedValueEnd(line, start, {
      quote,
      unquoted,
      isSecret: (value, quoted, valueEnd) =>
        isNamedValueSecret(line, {
          label,
          separator,
          value,
          quoted,
          end: valueEnd,
        }),
    })
    if (end !== undefined) return end
  }
  return undefined
}
