import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
import { countOccurrences } from './countOccurrences'
import { trimTrailing } from './trimTrailing'
import { valueBeforeOuterBracket } from './valueBeforeOuterBracket'

/**
 * `end` moved before the unmatched `)` or `]` that trail the value, which close
 * the text around it: `(token: V).` holds `V`, and judged with the `)` it would
 * read as code and stay.
 */
export const unenclosedValueEnd = (
  text: string,
  start: number,
  end: number,
) => {
  const whole = text.slice(start, end)
  // Counting before each bracket of a long value would be quadratic.
  let value =
    whole.length < JUDGED_VALUE_MAX_LENGTH
      ? valueBeforeOuterBracket(whole)
      : whole
  const unmatched = new Map(
    (
      [
        [')', '('],
        [']', '['],
      ] as const
    ).map(([closer, opener]) => [
      closer as string,
      countOccurrences(value, closer) -
        countOccurrences(value, `\\${closer}`) -
        countOccurrences(value, opener),
    ]),
  )
  for (;;) {
    const bare = trimTrailing(value, '.,;:&|')
    const closer = bare.slice(-1)
    const left = unmatched.get(closer) ?? 0
    if (left <= 0 || bare.at(-2) === '\\') return start + value.length
    unmatched.set(closer, left - 1)
    value = bare.slice(0, -1)
  }
}
