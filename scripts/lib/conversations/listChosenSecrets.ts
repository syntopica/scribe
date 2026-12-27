import type { ChosenSecretPassage } from './types/ChosenSecretPassage'
import type { ConversationFragmentRecord } from './types/ConversationFragmentRecord'

/**
 * The values the chosen passages point at in one fragment. A passage outside
 * its text was made for other bytes, and is refused rather than cut short.
 */
export const listChosenSecrets = (
  { fragmentSha256, record }: ConversationFragmentRecord,
  passages: readonly ChosenSecretPassage[] = [],
) =>
  passages
    .filter((passage) => passage.fragmentSha256 === fragmentSha256)
    .map(({ eventIndex, start, length }) => {
      const value =
        record.events[eventIndex]?.text.slice(start, start + length) ?? ''
      if (value.length !== length)
        throw new Error(
          `fragment ${fragmentSha256}: a chosen secret lies outside its text`,
        )
      return value
    })
