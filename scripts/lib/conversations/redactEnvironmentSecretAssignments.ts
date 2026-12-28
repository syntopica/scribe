import { ENVIRONMENT_ASSIGNMENT_PATTERN } from './constants/ENVIRONMENT_ASSIGNMENT_PATTERN'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { hasTokenShape } from './hasTokenShape'
import { isCredentialValue } from './isCredentialValue'
import { isNonSecretValue } from './isNonSecretValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isSecretVariableName } from './isSecretVariableName'
import { listValueReadings } from './listValueReadings'
import { redactMatchedValues } from './redactMatchedValues'
import { trimTrailing } from './trimTrailing'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value of an environment assignment whose name says what it
 * holds and whose value is token-shaped: `export RESEND_API_KEY=...` is a key,
 * `STOP_KEY = "Escape"` is a key binding and stays, and a URL is where a
 * credential goes, not one, as a code expression says how one is made.
 *
 * A password needs no token shape, only what `isCredentialValue` asks of one.
 * Kept on purpose: a value under eight characters, such as `DB_PASSWORD=root`,
 * mostly a default, and an unquoted plain word with text after it, mostly
 * prose. Alone on its line that word is `redactNamedSecrets`' to hide.
 */
export const redactEnvironmentSecretAssignments = (
  input: string,
): RedactedText =>
  redactMatchedValues(
    input,
    ENVIRONMENT_ASSIGNMENT_PATTERN,
    (match, valueStart) => {
      const { name = '', quote = '', value = '' } = match.groups ?? {}
      const quoted = quote !== ''
      const password = isPasswordLabel(name)
      const context = { quoted, password, delimited: quoted }
      const isSecret =
        isSecretVariableName(name) &&
        listValueReadings(value).some(
          (reading) =>
            reading.length >= 8 &&
            !reading.includes('://') &&
            !isNonSecretValue(reading, context) &&
            (hasTokenShape(reading) ||
              // A comma that only ends a code line, as in `isNamedValueSecret`.
              (password &&
                isCredentialValue(trimTrailing(reading, ','), context))),
        )
      return isSecret ? valueStart : undefined
    },
    UNQUOTED_VALUE_PATTERN,
  )
