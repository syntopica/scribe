import { ENVIRONMENT_ASSIGNMENT_PATTERN } from './constants/ENVIRONMENT_ASSIGNMENT_PATTERN'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { hasTokenShape } from './hasTokenShape'
import { isNonSecretValue } from './isNonSecretValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isSecretVariableName } from './isSecretVariableName'
import { listValueReadings } from './listValueReadings'
import { redactMatchedValues } from './redactMatchedValues'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value of an environment assignment whose name says what it
 * holds and whose value is token-shaped: `export RESEND_API_KEY=...` is a key,
 * `STOP_KEY = "Escape"` is a key binding and stays, and a URL is where a
 * credential goes, not one, as a code expression says how one is made.
 */
export const redactEnvironmentSecretAssignments = (
  input: string,
): RedactedText =>
  redactMatchedValues(
    input,
    ENVIRONMENT_ASSIGNMENT_PATTERN,
    (match, valueStart) => {
      const { name = '', quote = '', value = '' } = match.groups ?? {}
      const context = { quoted: quote !== '', password: isPasswordLabel(name) }
      const isSecret =
        isSecretVariableName(name) &&
        listValueReadings(value).some(
          (reading) =>
            reading.length >= 8 &&
            hasTokenShape(reading) &&
            !reading.includes('://') &&
            !isNonSecretValue(reading, context),
        )
      return isSecret ? valueStart : undefined
    },
    UNQUOTED_VALUE_PATTERN,
  )
