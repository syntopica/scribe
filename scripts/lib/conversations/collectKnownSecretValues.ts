import { isKnownSecretCandidate } from './isKnownSecretCandidate'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { CollectKnownSecretValuesOptions } from './types/CollectKnownSecretValuesOptions'

/**
 * Every span the pattern redactor removes from the planned fragments, and the
 * token-shaped ones among them.
 *
 * Plan, apply and verify each derive the set from the same generation and the
 * same redactor, both of which the plan pins, so the set itself is never
 * written down: it is a list of credentials.
 */
export const collectKnownSecretValues = async (
  options: CollectKnownSecretValuesOptions,
) => {
  const spans = new Set<string>()
  for await (const found of spreadConversationSegments({
    ...options,
    task: 'redactedSpans',
    context: { planned: options.planned },
  }))
    for (const span of found) spans.add(span)
  return {
    spans,
    values: new Set([...spans].filter(isKnownSecretCandidate)),
  }
}
