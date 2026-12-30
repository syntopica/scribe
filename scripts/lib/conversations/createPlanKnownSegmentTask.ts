import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { holdsKnownSecret } from './holdsKnownSecret'
import { redactConversationRecord } from './redactConversationRecord'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlanKnownSegmentContext } from './types/PlanKnownSegmentContext'

/** The second pass of a redaction plan: clean fragments holding a known value. */
export const createPlanKnownSegmentTask = (
  context: PlanKnownSegmentContext,
) => {
  const redactKnown = createKnownSecretRedactor(context.values)
  return async (location: ConversationArchiveSegmentLocation) => {
    const holding: string[] = []
    await forEachConversationArchiveSegmentEntry(
      location,
      (entry) => {
        const { fragmentSha256, record } = entry
        if (!context.clean.has(fragmentSha256)) return
        const holds = context.rewritten.has(fragmentSha256)
          ? redactConversationRecord(record, redactKnown) !== record
          : holdsKnownSecret(record, redactKnown)
        if (holds) holding.push(fragmentSha256)
      },
      { wanted: context.clean },
    )
    return holding
  }
}
