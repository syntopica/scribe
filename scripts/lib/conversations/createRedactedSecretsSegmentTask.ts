import { addPlannedFragmentSecrets } from './addPlannedFragmentSecrets'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlannedFragmentsContext } from './types/PlannedFragmentsContext'
import type { PlannedSecretsSegmentResult } from './types/PlannedSecretsSegmentResult'

/** The secrets the patterns take out of one segment's planned fragments. */
export const createRedactedSecretsSegmentTask =
  (context: PlannedFragmentsContext) =>
  async (location: ConversationArchiveSegmentLocation) => {
    const result: PlannedSecretsSegmentResult = { secrets: [], patterned: [] }
    await forEachConversationArchiveSegmentEntry(
      location,
      (entry) => {
        addPlannedFragmentSecrets(result, entry, context)
      },
      { wanted: context.planned },
    )
    return { ...result, secrets: [...new Set(result.secrets)] }
  }
