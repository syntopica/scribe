import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listChosenSecrets } from './listChosenSecrets'
import { listRecordRedactedSecrets } from './listRecordRedactedSecrets'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlannedFragmentsContext } from './types/PlannedFragmentsContext'

/** The secrets the patterns take out of one segment's planned fragments. */
export const createRedactedSecretsSegmentTask =
  (context: PlannedFragmentsContext) =>
  async (location: ConversationArchiveSegmentLocation) => {
    const secrets = new Set<string>()
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      if (!context.planned.has(entry.fragmentSha256)) return
      for (const secret of listRecordRedactedSecrets(entry.record))
        secrets.add(secret)
      for (const secret of listChosenSecrets(entry, context.chosenSecrets))
        secrets.add(secret)
    })
    return [...secrets]
  }
