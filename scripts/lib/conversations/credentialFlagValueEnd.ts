import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { VALUE_LINE_END_PATTERN } from './constants/VALUE_LINE_END_PATTERN'
import { isCredentialValue } from './isCredentialValue'
import { isPasswordFlagName } from './isPasswordFlagName'
import { isPasswordLiteral } from './isPasswordLiteral'
import { matchEndAt } from './matchEndAt'
import { redactedValueEnd } from './redactedValueEnd'
import type { CredentialFlag } from './types/CredentialFlag'

/** Where the value of a credential flag ends, or `undefined` when it stays. */
export const credentialFlagValueEnd = (
  text: string,
  start: number,
  { name, quote }: CredentialFlag,
) =>
  redactedValueEnd(text, start, {
    quote,
    unquoted: UNQUOTED_VALUE_PATTERN,
    isSecret: (value, quoted, end) => {
      if (isPasswordFlagName(name))
        return isPasswordLiteral(text, value, quoted, end)
      return isCredentialValue(value, {
        password: false,
        quoted,
        delimited:
          quoted ||
          value.length >= JUDGED_VALUE_MAX_LENGTH ||
          matchEndAt(VALUE_LINE_END_PATTERN, text, end) !== undefined,
      })
    },
  })
