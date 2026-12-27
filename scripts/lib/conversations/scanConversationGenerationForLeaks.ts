import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { spreadConversationSegments } from './spreadConversationSegments'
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
  const containing: ConversationFieldLeak[] = []
  const unredactable: ConversationFieldLeak[] = []
  for await (const found of spreadConversationSegments({
    segmentsDirectory: segments,
    segmentSha256: await listConversationArchiveSegments(segments),
    generation,
    workers: options.workers,
    report: options.report,
    task: 'leakScan',
    context: {
      needles: options.needles,
      conversationIds: options.conversationIds,
    },
  })) {
    for (const leak of found.containing) containing.push(leak)
    for (const leak of found.unredactable) unredactable.push(leak)
  }
  return { containing, unredactable }
}
