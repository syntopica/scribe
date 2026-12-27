import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listRecordRedactedSpans } from './listRecordRedactedSpans'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlannedFragmentsContext } from './types/PlannedFragmentsContext'

/** The text the patterns take out of one segment's planned fragments. */
export const createRedactedSpansSegmentTask =
  (context: PlannedFragmentsContext) =>
  async (location: ConversationArchiveSegmentLocation) => {
    const spans = new Set<string>()
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      if (!context.planned.has(entry.fragmentSha256)) return
      for (const span of listRecordRedactedSpans(entry.record)) spans.add(span)
    })
    return [...spans]
  }
