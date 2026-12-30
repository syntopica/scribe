import { spreadConversationSegments } from './spreadConversationSegments'
import type { CollectKnownSecretValuesOptions } from './types/CollectKnownSecretValuesOptions'

/**
 * Every secret the pattern redactor removes from the planned fragments
 * (`listRedactedSecrets`), and those a person pointed out in them; and which
 * events the patterns change in each fragment.
 *
 * Plan, apply and verify each derive the set from the same generation and the
 * same redactor, both of which the plan pins, so the set itself is never
 * written down: it is a list of credentials.
 */
export const collectKnownSecretValues = async (
  options: CollectKnownSecretValuesOptions,
) => {
  const values = new Set<string>()
  const patterned = new Map<string, readonly number[]>()
  for await (const found of spreadConversationSegments({
    ...options,
    task: 'redactedSecrets',
    context: {
      planned: options.planned,
      chosenSecrets: options.chosenSecrets,
    },
  })) {
    for (const value of found.secrets) values.add(value)
    for (const [sha256, events] of found.patterned)
      patterned.set(sha256, events)
  }
  return { values, patterned }
}
