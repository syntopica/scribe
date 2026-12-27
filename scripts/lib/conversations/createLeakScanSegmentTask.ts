import { createNeedleMatcher } from './createNeedleMatcher'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listConversationFieldLeaks } from './listConversationFieldLeaks'
import { listUnredactableConversationFields } from './listUnredactableConversationFields'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { LeakScanSegmentContext } from './types/LeakScanSegmentContext'
import type { LeakScanSegmentResult } from './types/LeakScanSegmentResult'

/** The fields of one segment that still leak what a redaction removed. */
export const createLeakScanSegmentTask = (context: LeakScanSegmentContext) => {
  const contains = createNeedleMatcher(context.needles)
  return async (location: ConversationArchiveSegmentLocation) => {
    const result: LeakScanSegmentResult = { containing: [], unredactable: [] }
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      result.containing.push(...listConversationFieldLeaks(entry, contains))
      if (!context.conversationIds.has(entry.conversationId)) return
      for (const field of listUnredactableConversationFields(entry))
        result.unredactable.push({
          fragmentSha256: entry.fragmentSha256,
          field,
        })
    })
    return result
  }
}
