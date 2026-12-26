import { ATRIUM_KEY_MIN_LENGTH } from './constants/ATRIUM_KEY_MIN_LENGTH'
import { ATRIUM_KEY_PATTERN } from './constants/ATRIUM_KEY_PATTERN'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace an `atrium_` run that has the length and a capital of a server key.
 *
 * The capital spares long snake_case names; a random key lacks one in about 1
 * of 10^10.
 */
export const redactAtriumKeys = (input: string): RedactedText => {
  let redactions = 0
  const text = input.replace(ATRIUM_KEY_PATTERN, (whole, body: string) => {
    if (body.length < ATRIUM_KEY_MIN_LENGTH || body === body.toLowerCase())
      return whole
    redactions++
    return '[REDACTED:token]'
  })
  return { text, redactions }
}
