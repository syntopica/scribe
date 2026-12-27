import { INLINE_SECRET_PATTERN } from './constants/INLINE_SECRET_PATTERN'
import { hasTokenShape } from './hasTokenShape'
import { isFilePathValue } from './isFilePathValue'
import { isIdentifierUnderKey } from './isIdentifierUnderKey'
import { isInlineSecretLabel } from './isInlineSecretLabel'
import { isNonSecretValue } from './isNonSecretValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isSchemeRelativeUrl } from './isSchemeRelativeUrl'
import { redactMatchedValues } from './redactMatchedValues'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value of an inline `Label: value` credential when the label
 * names one and the value has both letters and digits.
 *
 * Notes and messages keep credentials as bullets ("- Client secret: `...`",
 * "Token API Hetzner Cloud: ..."), which the assigned-key list never sees. A
 * value without both letters and digits is prose, not a token, and stays, and
 * so does a file path or the rest of a URL.
 */
export const redactLabelledInlineSecrets = (input: string): RedactedText =>
  redactMatchedValues(input, INLINE_SECRET_PATTERN, (match, valueStart) => {
    const { label: rawLabel = '', quote = '', value = '' } = match.groups ?? {}
    const label =
      rawLabel
        .split(/[|*•;,/]| - /u)
        .at(-1)
        ?.trim() ?? ''
    const isSecret =
      hasTokenShape(value) &&
      !isSchemeRelativeUrl(value) &&
      !isFilePathValue(value) &&
      isInlineSecretLabel(label) &&
      !isIdentifierUnderKey(label, value) &&
      !isNonSecretValue(value, {
        quoted: quote !== '',
        password: isPasswordLabel(label),
      })
    return isSecret ? valueStart : undefined
  })
