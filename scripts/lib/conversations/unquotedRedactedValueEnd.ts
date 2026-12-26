import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
import { isReferenceValueAt } from './isReferenceValueAt'
import { listValueReadings } from './listValueReadings'
import { matchEndAt } from './matchEndAt'
import type { RedactedValueReader } from './types/RedactedValueReader'
import { unenclosedValueEnd } from './unenclosedValueEnd'
import { unswallowedValueEnd } from './unswallowedValueEnd'

/**
 * Where the unquoted value at `start` ends, or `undefined` when it stays.
 *
 * shortcut: a value is judged on its first `JUDGED_VALUE_MAX_LENGTH`
 * characters, raise it if a longer reference ever has to stay; a redacted one
 * goes whole.
 */
export const unquotedRedactedValueEnd = (
  text: string,
  start: number,
  { unquoted, isSecret }: RedactedValueReader,
) => {
  const limit = start + JUDGED_VALUE_MAX_LENGTH
  const read = matchEndAt(unquoted, text, start, limit) ?? start
  const isLong = read >= limit
  const judged = isLong ? read : unenclosedValueEnd(text, start, read)
  const isRedacted = listValueReadings(text.slice(start, judged)).some(
    (reading) =>
      !isReferenceValueAt(reading, 0) &&
      isSecret(reading, false, start + reading.length),
  )
  if (!isRedacted) return undefined
  const end = isLong
    ? unenclosedValueEnd(text, start, matchEndAt(unquoted, text, read) ?? read)
    : judged
  return unswallowedValueEnd(text, start, end)
}
