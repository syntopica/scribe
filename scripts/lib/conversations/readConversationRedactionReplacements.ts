import { collectKnownSecretValues } from './collectKnownSecretValues'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { ReadConversationRedactionReplacementsOptions } from './types/ReadConversationRedactionReplacementsOptions'

/**
 * What re-redacting the planned fragments of a generation produces, recomputed
 * from the generation itself rather than taken from apply's report.
 *
 * `replaced` maps each planned fragment found to its replacement's hash (equal
 * when the redactor changes nothing). `spans` is the text the redactor took
 * out, which must appear nowhere in the new generation. `stillRedactable`
 * names replacements the redactor would change again: a redactor that is not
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
  const pass = {
    segmentsDirectory: segments,
    segmentSha256: await listConversationArchiveSegments(segments),
    generation,
    workers: options.workers,
    report: options.report,
  }
  const { spans, values } = await collectKnownSecretValues({
    ...pass,
    planned: options.planned,
  })
  const replaced = new Map<string, string>()
  const stillRedactable = new Set<string>()
  for await (const found of spreadConversationSegments({
    ...pass,
    task: 'redactionCheck',
    context: { planned: options.planned, values },
  })) {
    for (const [from, to] of found.replaced) replaced.set(from, to)
    for (const hash of found.stillRedactable) stillRedactable.add(hash)
  }
  return { replaced, spans, stillRedactable }
}
