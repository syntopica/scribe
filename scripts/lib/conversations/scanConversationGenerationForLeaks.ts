import { createNeedleMatcher } from './createNeedleMatcher'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { listConversationFieldLeaks } from './listConversationFieldLeaks'
import { listUnredactableConversationFields } from './listUnredactableConversationFields'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import type { ConversationFieldLeak } from './types/ConversationFieldLeak'
import type { ScanConversationGenerationForLeaksOptions } from './types/ScanConversationGenerationForLeaksOptions'

/**
 * Every field of a generation that still leaks what a redaction removed.
 *
 * `needles` are searched in every string of every entry -- ids, paths and
 * hosts included, not only the fields the redactor rewrites -- and the entries
 * of `conversationIds` are also checked for fields the redactor's patterns
 * still match but cannot rewrite. Read-only, one entry at a time.
 */
export const scanConversationGenerationForLeaks = async (
  options: ScanConversationGenerationForLeaksOptions,
) => {
  const { generation, segments } =
    await readConversationArchiveGenerationManifest(
      options.root,
      options.generationId,
    )
  const contains = createNeedleMatcher(options.needles)
  const containing: ConversationFieldLeak[] = []
  const unredactable: ConversationFieldLeak[] = []
  for (const sha256 of await listConversationArchiveSegments(segments))
    await forEachConversationArchiveSegmentEntry(
      { segmentsDirectory: segments, sha256, generation },
      (entry) => {
        containing.push(...listConversationFieldLeaks(entry, contains))
        if (!options.conversationIds.has(entry.conversationId)) return
        for (const field of listUnredactableConversationFields(entry))
          unredactable.push({ fragmentSha256: entry.fragmentSha256, field })
      },
    )
  return { containing, unredactable }
}
