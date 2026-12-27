import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listChosenSecrets } from './listChosenSecrets'
import { listUnredactableConversationFields } from './listUnredactableConversationFields'
import { readConversationRecordPatternRedaction } from './readConversationRecordPatternRedaction'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { PlanScanSegmentContext } from './types/PlanScanSegmentContext'
import type { PlanScanSegmentResult } from './types/PlanScanSegmentResult'

/**
 * The first pass of a plan over one segment: every fragment's reference and,
 * on a redaction, what the patterns find in each requested one.
 */
export const createPlanScanSegmentTask =
  (context: PlanScanSegmentContext) =>
  async (location: ConversationArchiveSegmentLocation) => {
    const result: PlanScanSegmentResult = {
      entries: [],
      matched: [],
      redactable: [],
      unredactable: [],
      values: [],
      clean: [],
      rewritten: [],
    }
    await forEachConversationArchiveSegmentEntry(location, (entry) => {
      const { conversationId, fragmentSha256, record } = entry
      result.entries.push({ conversationId, fragmentSha256 })
      const conversationRequested =
        context.requestedConversations.has(conversationId)
      if (conversationRequested) result.matched.push(conversationId)
      if (
        !context.redacting ||
        (!conversationRequested &&
          !context.requestedFragments.has(fragmentSha256))
      )
        return
      const found = readConversationRecordPatternRedaction(record)
      result.values.push(
        ...found.secrets,
        ...listChosenSecrets(entry, context.chosenSecrets),
      )
      if (found.redactions > 0) result.redactable.push(fragmentSha256)
      else {
        result.clean.push(fragmentSha256)
        if (found.rewritten) result.rewritten.push(fragmentSha256)
      }
      if (listUnredactableConversationFields(entry, found.secrets).length > 0)
        result.unredactable.push(conversationId)
    })
    return result
  }
