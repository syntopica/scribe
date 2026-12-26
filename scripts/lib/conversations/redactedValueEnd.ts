import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { quotedValueEnd } from './quotedValueEnd'
import type { RedactedValueReader } from './types/RedactedValueReader'
import { unquotedRedactedValueEnd } from './unquotedRedactedValueEnd'

/**
 * Where the value at `start` ends, or `undefined` when it stays.
 *
 * A value whose opening quote is closed goes whole; any other is read as
 * unquoted. A reference stays, and the reader judges the rest.
 */
export const redactedValueEnd = (
  text: string,
  start: number,
  reader: RedactedValueReader,
) => {
  const end =
    reader.quote === undefined
      ? undefined
      : quotedValueEnd(text, start, reader.quote)
  if (end === undefined) return unquotedRedactedValueEnd(text, start, reader)
  const value = text.slice(start, end)
  return !QUOTED_REFERENCE_PATTERN.test(value) &&
    reader.isSecret(value, true, end)
    ? end
    : undefined
}
