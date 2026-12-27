import { KNOWN_SECRET_MIN_LENGTH } from './constants/KNOWN_SECRET_MIN_LENGTH'
import { isConversationDigest } from './isConversationDigest'
import type { ChosenSecretPassage } from './types/ChosenSecretPassage'

/** Whether a value read from a file names the place of one chosen secret. */
export const isChosenSecretPassage = (
  value: unknown,
): value is ChosenSecretPassage => {
  if (typeof value !== 'object' || value === null) return false
  const passage = value as Partial<ChosenSecretPassage>
  return (
    isConversationDigest(passage.fragmentSha256) &&
    Number.isSafeInteger(passage.eventIndex) &&
    Number(passage.eventIndex) >= 0 &&
    Number.isSafeInteger(passage.start) &&
    Number(passage.start) >= 0 &&
    Number.isSafeInteger(passage.length) &&
    Number(passage.length) >= KNOWN_SECRET_MIN_LENGTH
  )
}
