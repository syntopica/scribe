import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
import { VALUE_LINE_END_PATTERN } from './constants/VALUE_LINE_END_PATTERN'
import { isCredentialValue } from './isCredentialValue'
import { isIdentifierUnderKey } from './isIdentifierUnderKey'
import { isPasswordLabel } from './isPasswordLabel'
import { isPasswordLiteral } from './isPasswordLiteral'
import { isPasswordVariableName } from './isPasswordVariableName'
import { isUpperCaseText } from './isUpperCaseText'
import { matchEndAt } from './matchEndAt'
import { redactAtriumKeys } from './redactAtriumKeys'
import { trimTrailing } from './trimTrailing'
import type { NamedValue } from './types/NamedValue'

/**
 * Whether the value after a credential name is a credential this rule hides.
 *
 * An upper-case `NAME=value` is the environment rule's, unless that rule may
 * leave it: any value after a password word, a quoted value that holds spaces or
 * opens like a path or an expansion, or one that a bracket around it closes.
 */
export const isNamedValueSecret = (
  line: string,
  { label, separator, value, quoted, end }: NamedValue,
) => {
  // A bare Atrium key keeps its own marker, whatever encoding precedes it.
  if (!quoted && redactAtriumKeys(value).redactions > 0) return false
  if (isIdentifierUnderKey(label, trimTrailing(value, '.,;:'))) return false
  if (
    (separator === '=' || separator === ',') &&
    isPasswordVariableName(label.split(' ').at(-1) ?? '')
  )
    return isPasswordLiteral(line, value, quoted, end)
  const password = isPasswordLabel(label)
  const isLeftByEnvironmentRule =
    password ||
    (quoted && (value.includes(' ') || /^[$/~.<{(]/u.test(value))) ||
    /^[)\]]/u.test(line.charAt(end))
  if (separator === '=' && isUpperCaseText(label) && !isLeftByEnvironmentRule)
    return false
  return isCredentialValue(
    // The environment reading keeps a comma that only ends a code line.
    quoted ? value : trimTrailing(value, ','),
    {
      password,
      quoted,
      delimited:
        quoted ||
        value.length >= JUDGED_VALUE_MAX_LENGTH ||
        matchEndAt(VALUE_LINE_END_PATTERN, line, end) !== undefined,
    },
  )
}
