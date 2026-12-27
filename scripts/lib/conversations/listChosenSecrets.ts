import { isBoundedOccurrence } from './isBoundedOccurrence'
import { leavesNoPartOfValue } from './leavesNoPartOfValue'
import type { ChosenSecretPassage } from './types/ChosenSecretPassage'
import type { ConversationFragmentRecord } from './types/ConversationFragmentRecord'

/**
 * The values the chosen passages point at in one fragment. A passage that lies
 * outside its text was made for other bytes, and one inside a longer word or
 * cut by a pattern would not be replaced whole: each is refused.
 */
export const listChosenSecrets = (
  { fragmentSha256, record }: ConversationFragmentRecord,
  passages: readonly ChosenSecretPassage[] = [],
) =>
  passages
    .filter((passage) => passage.fragmentSha256 === fragmentSha256)
    .map(({ eventIndex, start, length }) => {
      const text = record.events[eventIndex]?.text ?? ''
      const value = text.slice(start, start + length)
      if (value.length !== length)
        throw new Error(
          `fragment ${fragmentSha256}: a chosen secret lies outside its text`,
        )
      if (
        !isBoundedOccurrence(text, start, length) ||
        !leavesNoPartOfValue(text, value)
      )
        throw new Error(
          `fragment ${fragmentSha256}: a chosen secret is part of a longer word or value`,
        )
      return value
    })
