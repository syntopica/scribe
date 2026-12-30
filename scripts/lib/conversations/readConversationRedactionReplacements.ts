import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { ReadConversationRedactionReplacementsOptions } from './types/ReadConversationRedactionReplacementsOptions'

/**
 * What re-redacting the planned fragments of a generation produces, recomputed
 * from the generation itself rather than taken from apply's report.
 *
 * `replaced` maps each planned fragment found to its replacement's hash (equal
 * when the redactor changes nothing). `stillRedactable` names replacements the redactor would change again: a redactor that is not
 * idempotent left something matching its own patterns behind.
 */
export const readConversationRedactionReplacements = async (
  options: ReadConversationRedactionReplacementsOptions,
) => {
  const { generation, segments } =
    await readConversationArchiveGenerationManifest(
      options.root,
      options.generationId,
    )
  const replaced = new Map<string, string>()
  const stillRedactable = new Set<string>()
  for await (const found of spreadConversationSegments({
    segmentsDirectory: segments,
    segmentSha256: await listConversationArchiveSegments(segments),
    generation,
    workers: options.workers,
    report: options.report,
    task: 'redactionCheck',
    context: {
      planned: options.planned,
      values: options.secrets,
      patterned: options.patterned,
    },
  })) {
    for (const [from, to] of found.replaced) replaced.set(from, to)
    for (const hash of found.stillRedactable) stillRedactable.add(hash)
  }
  return { replaced, stillRedactable }
}
