import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { planConversationArchiveErasure } from './planConversationArchiveErasure'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { scanConversationSegmentsForPlan } from './scanConversationSegmentsForPlan'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { PlanConversationArchiveErasureFromRootOptions } from './types/PlanConversationArchiveErasureFromRootOptions'

/**
 * Plan an erasure against the archive's current generation, in bounded memory.
 *
 * Segments are streamed one entry at a time in worker threads and only each
 * entry's conversation id and fragment hash are kept, so the plan costs a few
 * dozen bytes per fragment rather than the corpus. Every segment is read
 * through the generation barrier: a plan computed over a segment from another
 * generation would bind itself to a corpus apply will refuse.
 *
 * A redaction plan runs the current redactor over every requested fragment
 * and plans only those it would change: Atrium drops the derived records of
 * every conversation a plan names, so naming a clean one costs a re-synthesis
 * for nothing. Requested conversations with secret text in a field the
 * redactor cannot rewrite are reported into `unredactableConversationIds`.
 * The first pass runs the patterns once and collects every value they remove;
 * a second pass plans each fragment they left alone that holds a bare copy of
 * one (`collectKnownSecretValues` says why the values are never written).
 */
export const planConversationArchiveErasureFromRoot = async (
  options: PlanConversationArchiveErasureFromRootOptions,
) => {
  const { generation, segments } = await readConversationArchiveGeneration(
    options.root,
  )
  const present = await listConversationArchiveSegments(segments)
  const requestedConversations = new Set(options.removeConversationIds ?? [])
  const requestedFragments = new Set(options.removeFragmentSha256 ?? [])
  const redacting = options.reason === 'redaction'
  const pass = {
    segmentsDirectory: segments,
    segmentSha256: present,
    generation,
    workers: options.workers,
    report: options.report,
  }
  const { entries, matched, redactable, unredactable, ...found } =
    await scanConversationSegmentsForPlan(pass, {
      redacting,
      requestedConversations,
      requestedFragments,
      chosenSecrets: options.chosenSecrets,
    })
  const { values, clean, rewritten } = found
  if (values.size > 0 && clean.size > 0)
    for await (const holding of spreadConversationSegments({
      ...pass,
      task: 'planKnown',
      context: { values, clean, rewritten },
    }))
      for (const hash of holding) redactable.add(hash)
  for (const { fragmentSha256 } of options.chosenSecrets ?? [])
    if (!redactable.has(fragmentSha256))
      throw new Error(
        `a chosen secret names fragment ${fragmentSha256}, which this plan does not redact`,
      )
  // A segment proves itself only after its last entry, so the caller's sets
  // are filled once every segment has.
  for (const id of matched) options.matchedConversationIds?.add(id)
  for (const id of unredactable) options.unredactableConversationIds?.add(id)
  return planConversationArchiveErasure({
    entries,
    segmentSha256: present,
    fromGenerationId: generation.generationId,
    createdAt: options.createdAt,
    reason: options.reason,
    ...(redacting
      ? {
          removeFragmentSha256: [...redactable],
          chosenSecrets: options.chosenSecrets,
        }
      : {
          removeFragmentSha256: [...requestedFragments],
          removeConversationIds: [...requestedConversations],
        }),
  })
}
