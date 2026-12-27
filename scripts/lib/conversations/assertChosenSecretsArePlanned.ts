import type { ConversationErasurePlan } from './types/ConversationErasurePlan'

/** Refuse a plan with a chosen secret in a fragment it does not replace. */
export const assertChosenSecretsArePlanned = ({
  chosenSecrets = [],
  conversations,
}: ConversationErasurePlan) => {
  const planned = new Set(
    conversations.flatMap((entry) => entry.removedFragmentSha256),
  )
  if (!chosenSecrets.every((passage) => planned.has(passage.fragmentSha256)))
    throw new Error(
      'a chosen secret names a fragment the plan does not replace',
    )
}
