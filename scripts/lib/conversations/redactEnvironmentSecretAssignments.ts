import { ENVIRONMENT_ASSIGNMENT_PATTERN } from './constants/ENVIRONMENT_ASSIGNMENT_PATTERN'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { hasTokenShape } from './hasTokenShape'
import { isNonSecretValue } from './isNonSecretValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isPasswordLiteral } from './isPasswordLiteral'
import { isPasswordVariableName } from './isPasswordVariableName'
import { isSecretVariableName } from './isSecretVariableName'
import { listValueReadings } from './listValueReadings'
import { redactMatchedValues } from './redactMatchedValues'
import { redactedValueEnd } from './redactedValueEnd'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value of an environment assignment whose name says what it
 * holds and whose value is token-shaped: `export RESEND_API_KEY=...` is a key,
 * `STOP_KEY = "Escape"` is a key binding and stays, and a URL is where a
 * credential goes, not one, as a code expression says how one is made.
 *
 * Password assignments need no token shape, including ones outside the
 * named-label grammar.
 */
export const redactEnvironmentSecretAssignments = (
  input: string,
): RedactedText =>
  redactMatchedValues(
    input,
    ENVIRONMENT_ASSIGNMENT_PATTERN,
    (match, valueStart) => {
      const { name = '', quote = '', value = '' } = match.groups ?? {}
      if (!isSecretVariableName(name)) return undefined
      const quoted = quote !== ''
      if (isPasswordVariableName(name)) {
        const end = redactedValueEnd(input, valueStart, {
          quote: quoted ? quote : undefined,
          unquoted: UNQUOTED_VALUE_PATTERN,
          isSecret: (token, enclosed, right) =>
            isPasswordLiteral(input, token, enclosed, right),
        })
        return end === undefined ? undefined : [valueStart, end]
      }
      const password = isPasswordLabel(name)
      const context = { quoted, password, delimited: quoted }
      const isSecret = listValueReadings(value).some(
        (reading) =>
          reading.length >= 8 &&
          !reading.includes('://') &&
          !isNonSecretValue(reading, context) &&
          hasTokenShape(reading),
      )
      return isSecret ? [valueStart] : undefined
    },
    UNQUOTED_VALUE_PATTERN,
  )
