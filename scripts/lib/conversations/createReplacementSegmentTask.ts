import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { redactConversationRecord } from './redactConversationRecord'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { ConversationRecord } from './types/ConversationRecord'
import type { PlannedRedactionContext } from './types/PlannedRedactionContext'

/** The replacement of every planned fragment of one segment, by old hash. */
export const createReplacementSegmentTask = (
  context: PlannedRedactionContext,
) => {
  const redactKnown = createKnownSecretRedactor(context.values)
  return async (location: ConversationArchiveSegmentLocation) => {
    const replacements = new Map<string, ConversationRecord>()
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      if (!context.planned.has(entry.fragmentSha256)) return
      // The hosts ride beside the record, as the survivor stream hands them on.
      const record =
        entry.hosts === undefined
          ? entry.record
          : { ...entry.record, hosts: entry.hosts }
      replacements.set(
        entry.fragmentSha256,
        redactConversationRecord(record, redactKnown),
      )
    })
    return replacements
  }
}
