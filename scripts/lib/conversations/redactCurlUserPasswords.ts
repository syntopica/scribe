import { CURL_COMMAND_PATTERN } from './constants/CURL_COMMAND_PATTERN'
import { redactCurlCommandPasswords } from './redactCurlCommandPasswords'
import type { RedactedText } from './types/RedactedText'

/** Replace the password of `-u user:password` in every `curl` command. */
export const redactCurlUserPasswords = (input: string): RedactedText => {
  let redactions = 0
  const text = input.replace(CURL_COMMAND_PATTERN, (command) => {
    const result = redactCurlCommandPasswords(command)
    redactions += result.redactions
    return result.text
  })
  return { text, redactions }
}
