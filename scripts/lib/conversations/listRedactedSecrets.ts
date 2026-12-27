import { isKnownSecretCandidate } from './isKnownSecretCandidate'
import { listRemovedSpans } from './listRemovedSpans'
import { listRemovedSpanSecrets } from './listRemovedSpanSecrets'

/**
 * The secrets the redactor took out of `original` to produce `redacted` that
 * are replaced wherever else they appear, and that verify proves absent.
 *
 * One list for both on purpose: verify once searched for more than the
 * redactor replaces, so no redaction could pass it.
 */
export const listRedactedSecrets = (original: string, redacted: string) => [
  ...new Set(
    listRemovedSpans(original, redacted)
      .flatMap(listRemovedSpanSecrets)
      .filter(isKnownSecretCandidate),
  ),
]
