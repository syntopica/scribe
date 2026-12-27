import { spreadConversationSegments } from './spreadConversationSegments'
import type { CollectKnownSecretValuesOptions } from './types/CollectKnownSecretValuesOptions'

/**
 * Every secret the pattern redactor removes from the planned fragments
 * (`listRedactedSecrets`), and those a person pointed out in them.
 *
 * Plan, apply and verify each derive the set from the same generation and the
 * same redactor, both of which the plan pins, so the set itself is never
 * written down: it is a list of credentials.
 */
export const collectKnownSecretValues = async (
  options: CollectKnownSecretValuesOptions,
) => {
  const values = new Set<string>()
  for await (const found of spreadConversationSegments({
    ...options,
    task: 'redactedSecrets',
    context: {
      planned: options.planned,
      chosenSecrets: options.chosenSecrets,
    },
  }))
    for (const value of found) values.add(value)
  return values
}
