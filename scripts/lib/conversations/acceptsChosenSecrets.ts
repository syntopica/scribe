import { isChosenSecretPassage } from './isChosenSecretPassage'
import type { ConversationErasurePlan } from './types/ConversationErasurePlan'

/** Whether a plan's chosen secrets are absent, or passages on a redaction. */
export const acceptsChosenSecrets = ({
  reason,
  chosenSecrets,
}: Partial<ConversationErasurePlan>) =>
  chosenSecrets === undefined ||
  (reason === 'redaction' &&
    Array.isArray(chosenSecrets) &&
    chosenSecrets.every(isChosenSecretPassage))
