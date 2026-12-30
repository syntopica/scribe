import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { hashConversationFragment } from './hashConversationFragment'
import { redactConversationRecord } from './redactConversationRecord'
import { redactPlannedConversationRecord } from './redactPlannedConversationRecord'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlannedRedactionContext } from './types/PlannedRedactionContext'
import type { RedactionCheckSegmentResult } from './types/RedactionCheckSegmentResult'

/** What verify recomputes for the planned fragments of one segment. */
export const createRedactionCheckSegmentTask = (
  context: PlannedRedactionContext,
) => {
  const redactKnown = createKnownSecretRedactor(context.values)
  return async (location: ConversationArchiveSegmentLocation) => {
    const result: RedactionCheckSegmentResult = {
      replaced: [],
      stillRedactable: [],
    }
    await forEachConversationArchiveSegmentEntry(
      location,
      (entry) => {
        if (!context.planned.has(entry.fragmentSha256)) return
        const { record } = entry
        const replacement = redactPlannedConversationRecord(
          record,
          redactKnown,
          context.patterned?.get(entry.fragmentSha256),
        )
        const replacementSha256 = hashConversationFragment(replacement)
        result.replaced.push([entry.fragmentSha256, replacementSha256])
        // An event that came back as it was has just been read by the redactor.
        const changed = {
          ...replacement,
          events: replacement.events.filter(
            (event, index) => event !== record.events[index],
          ),
        }
        if (redactConversationRecord(changed, redactKnown) !== changed)
          result.stillRedactable.push(replacementSha256)
      },
      { wanted: context.planned },
    )
    return result
  }
}
