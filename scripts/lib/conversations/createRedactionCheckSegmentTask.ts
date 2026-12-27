import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { hashConversationFragment } from './hashConversationFragment'
import { redactConversationRecord } from './redactConversationRecord'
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
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      if (!context.planned.has(entry.fragmentSha256)) return
      const replacement = redactConversationRecord(entry.record, redactKnown)
      const replacementSha256 = hashConversationFragment(replacement)
      result.replaced.push([entry.fragmentSha256, replacementSha256])
      if (redactConversationRecord(replacement, redactKnown) !== replacement)
        result.stillRedactable.push(replacementSha256)
    })
    return result
  }
}
