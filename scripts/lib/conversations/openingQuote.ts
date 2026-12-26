import { countBelow } from './countBelow'

/**
 * `quote`, found just before `start`, when it opens a value; `undefined` when
 * it closes a string that the label was inside, as in `"Key:") or`.
 * `positions` gives the quotes of the line (`quotePositions`).
 */
export const openingQuote = (
  line: string,
  start: number,
  quote: string | undefined,
  positions: () => ReadonlyMap<string, readonly number[]>,
) => {
  if (quote === undefined || !/^[ ),+;\]}]/u.test(line.charAt(start)))
    return quote
  const before = countBelow(positions().get(quote) ?? [], start - 1)
  return before % 2 === 1 ? undefined : quote
}
