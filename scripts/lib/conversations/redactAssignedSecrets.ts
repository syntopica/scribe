import { ASSIGNED_SECRET_PATTERNS } from './constants/ASSIGNED_SECRET_PATTERNS'
import { ASSIGNED_VALUE_REST_PATTERN } from './constants/ASSIGNED_VALUE_REST_PATTERN'
import { isNonSecretValue } from './isNonSecretValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isReferenceValueAt } from './isReferenceValueAt'
import { redactMatchedValues } from './redactMatchedValues'
import { trimTrailing } from './trimTrailing'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value of `api_key = ...`, `password: ...` and the other
 * assignments `ASSIGNED_SECRET_KEYS` names, unless the value is a reference or
 * is known not to be a credential (`isNonSecretValue`).
 */
export const redactAssignedSecrets = (input: string): RedactedText => {
  let text = input
  let redactions = 0
  for (const { key, pattern } of ASSIGNED_SECRET_PATTERNS) {
    const result = redactMatchedValues(
      text,
      pattern,
      (match, valueStart) => {
        const { prefix = '', value = '' } = match.groups ?? {}
        // Leave --password= to the flag reader. Splitting at whitespace here
        // would discard the opening quote and expose the rest of the value.
        if (
          prefix.toLowerCase() === 'password=' &&
          /(?<![\p{L}\p{N}_-])--$/u.test(
            match.input.slice(Math.max(0, match.index - 3), match.index),
          )
        )
          return undefined
        const quoted =
          /["']/u.test(match.input.charAt(valueStart - 1)) ||
          value.startsWith('`')
        const isSpared =
          isReferenceValueAt(match.input, valueStart) ||
          isNonSecretValue(trimTrailing(value.replace(/^`+/u, ''), '`'), {
            quoted,
            password: isPasswordLabel(key),
          })
        return isSpared ? undefined : match.index + prefix.length
      },
      ASSIGNED_VALUE_REST_PATTERN,
    )
    text = result.text
    redactions += result.redactions
  }
  return { text, redactions }
}
