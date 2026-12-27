import type { AlignedLiteral } from './types/AlignedLiteral'
import type { TextRange } from './types/TextRange'

/**
 * One stretch the patterns left, without the parts that belong to `ranges`.
 *
 * A range that runs over an edge continues in the marker beside it and needs
 * none of its own. A stretch whose place is ambiguous goes whole when a range
 * comes near it: hiding a comma too many is better than leaving half a value.
 */
export const hideRangesInLiteral = (
  literal: AlignedLiteral,
  ranges: readonly TextRange[],
) => {
  const { text, first, last } = literal
  const near = ranges.filter(
    (range) => range.start < last + text.length && range.end > first,
  )
  if (first !== last && near.length > 0) return ''
  const pieces: string[] = []
  let copied = 0
  for (const range of near) {
    pieces.push(text.slice(copied, Math.max(0, range.start - first)))
    if (range.start >= first && range.end <= first + text.length)
      pieces.push('[REDACTED:secret]')
    copied = range.end - first
  }
  pieces.push(text.slice(copied))
  return pieces.join('')
}
