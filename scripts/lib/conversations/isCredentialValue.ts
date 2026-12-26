import { hasTokenShape } from './hasTokenShape'
import { isFilePathValue } from './isFilePathValue'
import { isNonSecretValue } from './isNonSecretValue'
import { isSchemeRelativeUrl } from './isSchemeRelativeUrl'
import { trimTrailing } from './trimTrailing'
import type { DelimitedCredentialContext } from './types/DelimitedCredentialContext'

/**
 * Whether a value of eight characters or more reads as the credential its label
 * promises, rather than prose, a path, code or a reference.
 *
 * A password is one when `delimited` (quoted, or alone to the end of its line),
 * or when it holds a digit, a symbol or mixed case. A key or a token needs
 * letters and digits.
 */
export const isCredentialValue = (
  value: string,
  context: DelimitedCredentialContext,
) => {
  const bare = trimTrailing(value, '.,;:')
  if (bare.length < 8 || isNonSecretValue(value, context)) return false
  if (!context.password)
    return (
      hasTokenShape(bare) &&
      !bare.includes('://') &&
      !isSchemeRelativeUrl(bare) &&
      !isFilePathValue(bare)
    )
  const mixedCase = bare !== bare.toLowerCase() && bare !== bare.toUpperCase()
  return (
    context.delimited ||
    mixedCase ||
    /\d/u.test(bare) ||
    !/^[\p{L}\p{N}]+$/u.test(bare)
  )
}
