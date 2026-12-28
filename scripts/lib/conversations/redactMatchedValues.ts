import { matchEndAt } from './matchEndAt'
import { searchFrom } from './searchFrom'
import type { RedactedText } from './types/RedactedText'
import { unswallowedValueEnd } from './unswallowedValueEnd'

/**
 * Replace the value that ends each match of `pattern`, a global regex with a
 * `value` group, from `hiddenStart` on; `undefined` spares it.
 *
 * A [start, end] pair has already been read, including any quoted spaces.
 * A spared value may hold the next name, as in `A=x;PASSWORD=y`, so the search
 * resumes where that value starts. `rest`, a sticky pattern, reads what a
 * bounded `value` group left.
 */
export const redactMatchedValues = (
  text: string,
  pattern: RegExp,
  hiddenStart: (
    match: RegExpExecArray,
    valueStart: number,
  ) => number | readonly [number, number?] | undefined,
  rest?: RegExp,
): RedactedText => {
  const pieces: string[] = []
  let done = 0
  let position = 0
  for (;;) {
    const match = searchFrom(pattern, text, position)
    if (match === null) break
    const valueEnd = match.index + match[0].length
    const valueStart = valueEnd - (match.groups?.['value'] ?? '').length
    const span = hiddenStart(match, valueStart)
    if (span === undefined) {
      position = valueStart
      continue
    }
    const start = typeof span === 'number' ? span : span[0]
    if (typeof span !== 'number' && span[1] !== undefined) {
      pieces.push(text.slice(done, start), '[REDACTED:secret]')
      done = span[1]
      position = done
      continue
    }
    const end =
      rest === undefined
        ? valueEnd
        : (matchEndAt(rest, text, valueEnd) ?? valueEnd)
    pieces.push(text.slice(done, start), '[REDACTED:secret]')
    done = unswallowedValueEnd(text, start, end)
    position = done
  }
  return {
    text: pieces.join('') + text.slice(done),
    redactions: pieces.length / 2,
  }
}
