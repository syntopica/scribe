import type { AlignedLiteral } from './types/AlignedLiteral'

/**
 * Where in `original` each stretch between the markers of `redacted` stands.
 *
 * They are found in order from the start and again from the end: a short one,
 * such as a comma, may also be inside a removed value, and then its place lies
 * somewhere between the two answers.
 */
export const alignRedactedText = (
  original: string,
  redacted: string,
): AlignedLiteral[] => {
  const markers = redacted.match(/\[REDACTED:[a-z-]+\]/gu) ?? []
  const literals = redacted
    .split(/\[REDACTED:[a-z-]+\]/u)
    .map((text, index) => ({
      text,
      marker: markers[index - 1] ?? '',
      first: 0,
      last: 0,
    }))
  let from = 0
  for (const [index, literal] of literals.entries()) {
    literal.first =
      index > 0 && index === literals.length - 1
        ? original.length - literal.text.length
        : original.indexOf(literal.text, from)
    if (literal.first < from || (index === 0 && literal.first > 0))
      throw new Error('a redacted text does not line up with its original')
    from = literal.first + literal.text.length
  }
  let until = original.length
  for (const [index, literal] of [...literals.entries()].reverse()) {
    literal.last =
      index === 0
        ? 0
        : original.lastIndexOf(literal.text, until - literal.text.length)
    until = literal.last
  }
  return literals
}
