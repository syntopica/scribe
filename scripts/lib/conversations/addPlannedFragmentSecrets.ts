import { listChosenSecrets } from './listChosenSecrets'
import { readConversationRecordPatternRedaction } from './readConversationRecordPatternRedaction'
import type { ConversationFragmentEntry } from './types/ConversationFragmentEntry'
import type { PlannedFragmentsContext } from './types/PlannedFragmentsContext'
import type { PlannedSecretsSegmentResult } from './types/PlannedSecretsSegmentResult'

/** Add what the patterns and a person's choices take out of one entry, if it is planned. */
export const addPlannedFragmentSecrets = (
  result: PlannedSecretsSegmentResult,
  entry: ConversationFragmentEntry,
  context: PlannedFragmentsContext,
) => {
  if (!context.planned.has(entry.fragmentSha256)) return
  const { secrets, patterned } = readConversationRecordPatternRedaction(
    entry.record,
  )
  result.patterned.push([entry.fragmentSha256, patterned])
  for (const secret of secrets) result.secrets.push(secret)
  for (const secret of listChosenSecrets(entry, context.chosenSecrets))
    result.secrets.push(secret)
}
