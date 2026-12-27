import { NEEDLE_PREFIX_LENGTH } from './constants/NEEDLE_PREFIX_LENGTH'
import { groupNeedlesByPrefixHash } from './groupNeedlesByPrefixHash'
import { hashTextWindow } from './hashTextWindow'
import { isBoundedOccurrence } from './isBoundedOccurrence'
import { leadingWindowWeight } from './leadingWindowWeight'
import { rollTextWindowHash } from './rollTextWindowHash'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'
import type { TextRange } from './types/TextRange'

/**
 * A redactor for the values already removed elsewhere in the archive.
 *
 * One pass per text: a rolling hash of every eight-unit window is looked up
 * among the values' prefixes, and the longest bounded value starting there is
 * replaced, with any other that overlaps it. A text holding none comes back as the same string.
 */
export const createKnownSecretRedactor = (
  values: Iterable<string>,
): KnownSecretRedactor => {
  const width = NEEDLE_PREFIX_LENGTH
  const byPrefix = groupNeedlesByPrefixHash(values)
  const leading = leadingWindowWeight(width)
  return (text) => {
    if (byPrefix.size === 0 || text.length < width)
      return { text, redactions: 0, ranges: [] }
    const ranges: TextRange[] = []
    let hash = hashTextWindow(text, 0, width)
    for (let start = 0; ; start++) {
      const value = byPrefix
        .get(hash)
        ?.find(
          (candidate) =>
            text.startsWith(candidate, start) &&
            isBoundedOccurrence(text, start, candidate.length),
        )
      if (value !== undefined) {
        const end = start + value.length
        const last = ranges.at(-1)
        // A value that begins inside the last one only makes it longer.
        if (last === undefined || start >= last.end) ranges.push({ start, end })
        else last.end = Math.max(last.end, end)
      }
      if (start + width >= text.length) break
      hash = rollTextWindowHash(
        hash,
        text.charCodeAt(start),
        text.charCodeAt(start + width),
        leading,
      )
    }
    if (ranges.length === 0) return { text, redactions: 0, ranges }
    const kept: string[] = []
    let copied = 0
    for (const { start, end } of ranges) {
      kept.push(text.slice(copied, start))
      copied = end
    }
    kept.push(text.slice(copied))
    return {
      text: kept.join('[REDACTED:secret]'),
      redactions: ranges.length,
      ranges,
    }
  }
}
