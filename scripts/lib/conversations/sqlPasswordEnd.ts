import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { credentialFlagValueEnd } from './credentialFlagValueEnd'
import { isPasswordLiteral } from './isPasswordLiteral'
import { quotedValueEnd } from './quotedValueEnd'

/**
 * Where the SQL string at `start` ends, or `undefined` when it stays. A doubled
 * quote is a quote inside the string. An unclosed string is read as an unquoted value.
 */
export const sqlPasswordEnd = (text: string, start: number, quote: string) => {
  let end = quotedValueEnd(text, start, quote)
  while (end !== undefined && text.startsWith(quote + quote, end))
    end = quotedValueEnd(text, end + 2 * quote.length, quote)
  if (end === undefined)
    return credentialFlagValueEnd(text, start, { name: 'password', quote })
  const value = text.slice(start, end)
  return !QUOTED_REFERENCE_PATTERN.test(value) &&
    isPasswordLiteral(text, value, true, end)
    ? end
    : undefined
}
