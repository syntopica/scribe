import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { credentialFlagValueEnd } from './credentialFlagValueEnd'
import { isPasswordLiteral } from './isPasswordLiteral'
import { sqlStringEnd } from './sqlStringEnd'

/**
 * Where the SQL password at `start` ends, or `undefined` when it stays. An
 * unclosed string is read as an unquoted value.
 */
export const sqlPasswordEnd = (text: string, start: number, quote: string) => {
  const end = sqlStringEnd(text, start, quote)
  if (end === undefined)
    return credentialFlagValueEnd(text, start, { name: 'password', quote })
  const value = text.slice(start, end)
  return !QUOTED_REFERENCE_PATTERN.test(value) &&
    isPasswordLiteral(text, value, true, end)
    ? end
    : undefined
}
