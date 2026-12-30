import { createNeedleMatcher } from './createNeedleMatcher'
import { listConversationFieldLeaks } from './listConversationFieldLeaks'
import { listUnredactableConversationFields } from './listUnredactableConversationFields'
import type { ConversationFragmentEntry } from './types/ConversationFragmentEntry'
import type { LeakScanSegmentContext } from './types/LeakScanSegmentContext'
import type { LeakScanSegmentResult } from './types/LeakScanSegmentResult'

/**
 * Adds to a result every field of an entry that still leaks what a redaction
 * removed.
 *
 * The needles are searched in every string of every entry -- ids, paths and
 * hosts included, not only the fields the redactor rewrites -- and the entries
 * of `conversationIds` are also checked for fields the redactor's patterns
 * still match but cannot rewrite.
 */
export const createFieldLeakScanner = (context: LeakScanSegmentContext) => {
  const contains = createNeedleMatcher(context.needles)
  return (entry: ConversationFragmentEntry, result: LeakScanSegmentResult) => {
    result.containing.push(...listConversationFieldLeaks(entry, contains))
    if (!context.conversationIds.has(entry.conversationId)) return
    for (const field of listUnredactableConversationFields(entry))
      result.unredactable.push({ fragmentSha256: entry.fragmentSha256, field })
  }
}
