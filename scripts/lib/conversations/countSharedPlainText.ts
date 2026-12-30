import { REDACTED_LINE_ALIGNMENT_LIMIT } from './constants/REDACTED_LINE_ALIGNMENT_LIMIT'
import { scoreRedactedPair } from './scoreRedactedPair'
import { splitRedactedLine } from './splitRedactedLine'

/**
 * How many characters two redactions of one line both show, or undefined when
 * no line can give both.
 *
 * A marker stands for any stretch, on either side, so each may hide what the
 * other shows. Every pair of places is scored from the end; the best alignment
 * is the one that shows most.
 * shortcut: longer lines than the limit are not compared; align around their
 * common parts if one ever puts a value back.
 */
export const countSharedPlainText = (
  one: string,
  other: string,
): number | undefined => {
  const a = splitRedactedLine(one)
  const b = splitRedactedLine(other)
  if (a.length * b.length > REDACTED_LINE_ALIGNMENT_LIMIT) return undefined
  // A last row and column past both ends, where only a marker can be left.
  const width = b.length + 1
  const best = new Int32Array((a.length + 1) * width).fill(-1)
  best[best.length - 1] = 0
  for (let at = best.length - 2; at >= 0; at--) {
    const i = Math.floor(at / width)
    const j = at % width
    best[at] = scoreRedactedPair(
      a[i] ?? '',
      b[j] ?? '',
      i < a.length ? (best[at + width] ?? -1) : -1,
      j < b.length ? (best[at + 1] ?? -1) : -1,
      i < a.length && j < b.length ? (best[at + width + 1] ?? -1) : -1,
    )
  }
  const shared = best[0] ?? -1
  return shared < 0 ? undefined : shared
}
