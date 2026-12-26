import { QUOTE_TOKEN_PATTERN } from './constants/QUOTE_TOKEN_PATTERN'

/** Where each kind of quote (`"`, `\"`, ...) stands in a line, in order. */
export const quotePositions = (line: string) => {
  const positions = new Map<string, number[]>()
  for (const match of line.matchAll(QUOTE_TOKEN_PATTERN)) {
    const known = positions.get(match[0])
    const position = match.index + match[0].length - 1
    if (known === undefined) positions.set(match[0], [position])
    else known.push(position)
  }
  return positions
}
