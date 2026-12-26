import { BASIC_AUTHORIZATION_PATTERN } from './constants/BASIC_AUTHORIZATION_PATTERN'
import type { RedactedText } from './types/RedactedText'

/** Replace the credential of each `Authorization: Basic` header. */
export const redactBasicAuthorization = (input: string): RedactedText => {
  let redactions = 0
  const text = input.replace(
    BASIC_AUTHORIZATION_PATTERN,
    (_whole, header: string) => {
      redactions++
      return `${header}[REDACTED:token]`
    },
  )
  return { text, redactions }
}
