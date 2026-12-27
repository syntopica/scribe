import type { RedactedText } from './types/RedactedText'

/** Replace each match by `replacement`, where `$1` is the pattern's first group. */
export const applyRedactionPattern = (
  input: string,
  pattern: RegExp,
  replacement: string,
): RedactedText => {
  let redactions = 0
  const text = input.replace(pattern, (_whole, first: string) => {
    redactions++
    return replacement.replace('$1', () => first)
  })
  return { text, redactions }
}
