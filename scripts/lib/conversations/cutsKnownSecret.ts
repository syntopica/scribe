import { listRemovedSpans } from './listRemovedSpans'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'

/**
 * Whether the patterns cut a known value of `text` in two. Each copy must be
 * inside a stretch they removed or still whole in what they left: one in
 * neither has lost a piece and keeps the rest in sight.
 */
export const cutsKnownSecret = (
  text: string,
  patterned: string,
  redactKnown: KnownSecretRedactor,
) => {
  const removed = listRemovedSpans(text, patterned).reduce(
    (total, span) => total + redactKnown(span.text).redactions,
    0,
  )
  return (
    removed + redactKnown(patterned).redactions < redactKnown(text).redactions
  )
}
