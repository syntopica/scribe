import { NAMED_ASSIGNMENT_PATTERN } from './constants/NAMED_ASSIGNMENT_PATTERN'
import { isNamedSecretLabel } from './isNamedSecretLabel'
import { namedSecretEnd } from './namedSecretEnd'
import { openingQuote } from './openingQuote'
import { quotePositions } from './quotePositions'
import { searchFrom } from './searchFrom'
import { spanishLabelStart } from './spanishLabelStart'
import type { RedactedText } from './types/RedactedText'

/** Replace the value after each name in one line that names a credential. */
export const redactNamedSecretsInLine = (line: string): RedactedText => {
  const pieces: string[] = []
  let done = 0
  let position = 0
  // Read once per line: doing it for each label was quadratic.
  let known: ReturnType<typeof quotePositions> | undefined
  const positions = () => (known ??= quotePositions(line))
  // Not `matchAll`: a label rejected for reaching back into a redacted value
  // hides the one after it, which starts where that value ends.
  for (;;) {
    const match = searchFrom(NAMED_ASSIGNMENT_PATTERN, line, position)
    if (match === null) break
    const start = match.index + match[0].length
    const { label: words = '', separator = '', quote } = match.groups ?? {}
    const label = spanishLabelStart(words)
    position = start
    if (start < done || !isNamedSecretLabel(label)) {
      if (match.index < done && done < start) position = done
      continue
    }
    const end = namedSecretEnd(line, {
      label,
      separator,
      // The quote after the comma of a `define` always opens its value.
      quote:
        separator === ',' ? quote : openingQuote(line, start, quote, positions),
      start,
    })
    if (end === undefined) continue
    pieces.push(line.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + line.slice(done),
    redactions: pieces.length / 2,
  }
}
