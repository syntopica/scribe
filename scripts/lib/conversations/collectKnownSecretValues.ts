import { addKnownSecretValues } from './addKnownSecretValues'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import type { CollectKnownSecretValuesOptions } from './types/CollectKnownSecretValuesOptions'

/**
 * Every token-shaped value the pattern redactor removes from the entries a
 * redaction covers, read one entry at a time.
 *
 * Plan, apply and verify each derive the set from the same generation and the
 * same redactor, both of which the plan pins, so the set itself is never
 * written down: it is a list of credentials.
 */
export const collectKnownSecretValues = async (
  options: CollectKnownSecretValuesOptions,
) => {
  const values = new Set<string>()
  for (const sha256 of options.segmentSha256)
    await forEachConversationArchiveSegmentEntry(
      {
        segmentsDirectory: options.segmentsDirectory,
        sha256,
        generation: options.generation,
      },
      (entry) => {
        if (options.includes(entry)) addKnownSecretValues(entry.record, values)
      },
    )
  return values
}
