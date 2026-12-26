import { CURL_PASSWORD_PATTERN } from './constants/CURL_PASSWORD_PATTERN'
import { CURL_USER_PATTERN } from './constants/CURL_USER_PATTERN'
import { redactedValueEnd } from './redactedValueEnd'
import type { RedactedText } from './types/RedactedText'

/** Replace the password of each `-u user:password` in one `curl` command. */
export const redactCurlCommandPasswords = (command: string): RedactedText => {
  const pieces: string[] = []
  let done = 0
  for (const match of command.matchAll(CURL_USER_PATTERN)) {
    const { quote: userQuote, close, own } = match.groups ?? {}
    // An open quote around `user:password` also closes the password.
    const isShared = userQuote !== undefined && close === undefined
    const start =
      match.index + match[0].length - (isShared ? (own ?? '').length : 0)
    if (start < done) continue
    const end = redactedValueEnd(command, start, {
      quote: isShared ? userQuote : own,
      unquoted: CURL_PASSWORD_PATTERN,
      isSecret: (value) => value !== '',
    })
    if (end === undefined) continue
    pieces.push(command.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + command.slice(done),
    redactions: pieces.length / 2,
  }
}
