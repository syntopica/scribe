/**
 * Where the value opened by `quote` (as `"` or `\"`) at `start` ends, or
 * `undefined` when nothing closes it.
 *
 * A quote escaped more deeply than the opening one belongs to the value. The
 * search stays on the line and within 4096 characters, so unmatched quotes cost
 * linear time.
 */
export const quotedValueEnd = (text: string, start: number, quote: string) => {
  const depth = quote.length - 1
  const mark = quote.slice(-1)
  const [line = ''] = text.slice(start, start + 4096).split('\n', 1)
  for (
    let position = line.indexOf(mark);
    position !== -1;
    position = line.indexOf(mark, position + 1)
  ) {
    let run = 0
    while (line[position - run - 1] === '\\') run++
    if (run % (2 * depth + 2) === depth) return start + position - depth
  }
  return undefined
}
