import type { RedactedText } from './types/RedactedText'

export const applyRedactionPattern = (
  input: string,
  pattern: RegExp,
  replacement: string,
): RedactedText => {
  let redactions = 0
  const text = input.replace(pattern, () => {
    redactions++
    return replacement
  })
  return { text, redactions }
}
