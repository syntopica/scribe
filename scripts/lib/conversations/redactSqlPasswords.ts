import { SQL_PASSWORD_PATTERN } from './constants/SQL_PASSWORD_PATTERN'
import { sqlPasswordEnd } from './sqlPasswordEnd'
import type { RedactedText } from './types/RedactedText'

/** Replace the password of `IDENTIFIED BY '...'` and `WITH PASSWORD '...'`. */
export const redactSqlPasswords = (input: string): RedactedText => {
  const pieces: string[] = []
  let done = 0
  for (const match of input.matchAll(SQL_PASSWORD_PATTERN)) {
    const start = match.index + match[0].length
    if (start < done) continue
    const end = sqlPasswordEnd(input, start, match.groups?.['quote'] ?? '')
    if (end === undefined) continue
    pieces.push(input.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + input.slice(done),
    redactions: pieces.length / 2,
  }
}
