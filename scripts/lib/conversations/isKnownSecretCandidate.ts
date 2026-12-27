import { KNOWN_SECRET_MIN_LENGTH } from './constants/KNOWN_SECRET_MIN_LENGTH'
import { hasTokenShape } from './hasTokenShape'
import { isDigitlessPasswordValue } from './isDigitlessPasswordValue'

/**
 * Whether a value the redactor removed is replaced wherever else it appears.
 *
 * A labelled credential recurs bare in other sessions: the census of
 * 2026-11-06 found 298 removed values in 10,382 other fragments. A value of at
 * least eight characters without whitespace is worth chasing when it holds
 * letters and digits, or a password's mix of cases and symbols; a shorter or
 * prose-shaped one would hit ordinary text.
 */
export const isKnownSecretCandidate = (value: string) =>
  value.length >= KNOWN_SECRET_MIN_LENGTH &&
  !/\s/u.test(value) &&
  !value.includes('[REDACTED:') &&
  (hasTokenShape(value) || isDigitlessPasswordValue(value))
