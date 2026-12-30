import { collectKnownSecretValues } from './collectKnownSecretValues'
import { conversationRedactorSha256 } from './conversationRedactorSha256'
import { hashConversationSegmentSet } from './hashConversationSegmentSet'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { sealStagedConversationGeneration } from './sealStagedConversationGeneration'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { ApplyConversationArchiveErasureOptions } from './types/ApplyConversationArchiveErasureOptions'

/**
 * Write the generation a reviewed erasure plan describes, and select nothing.
 *
 * The plan is refused unless the archive is still exactly the corpus it was
 * computed from: same current generation, same segment set. Each segment
 * becomes one base segment of a new generation, in worker threads: copied when
 * it is a base segment without a planned fragment, and otherwise written again
 * without them, so no byte of an erased fragment is copied. Segments captured
 * since the last generation become base segments as well.
 *
 * A redaction plan also runs each planned fragment through the current
 * redactor, and its replacement is sealed in its place. A fragment the
 * redactor leaves byte-identical is kept as it was and reported as unchanged.
 * The plan is refused if the redactor has changed since it was computed.
 *
 * The current reference is left alone. Cutover is a separate step, taken only
 * after every holder has the new generation and its verification passes, and
 * until the old generation is purged it is also the rollback.
 *
 * Writers must be frozen while this runs: a capture published between the
 * binding check and the seal would belong to the old generation only. The
 * freeze is the caller's precondition; this function does not take the lock
 * capture uses, because it holds no lock across a corpus-sized rewrite.
 */
export const applyConversationArchiveErasure = async (
  options: ApplyConversationArchiveErasureOptions,
) => {
  const { generation, segments } = await readConversationArchiveGeneration(
    options.root,
  )
  if (generation.generationId !== options.plan.fromGenerationId) {
    throw new Error(
      `the plan was computed against generation ${options.plan.fromGenerationId}, the archive is on ${generation.generationId}`,
    )
  }
  const present = await listConversationArchiveSegments(segments)
  if (hashConversationSegmentSet(present) !== options.plan.segmentSetSha256) {
    throw new Error(
      'the archive has moved since the plan was computed; plan it again',
    )
  }

  const redacting = options.plan.reason === 'redaction'
  if (
    redacting &&
    options.plan.redactorSha256 !== conversationRedactorSha256()
  ) {
    throw new Error(
      'the redactor has changed since the plan was computed; plan it again',
    )
  }

  const planned = new Set(
    options.plan.conversations.flatMap((entry) => entry.removedFragmentSha256),
  )
  const pass = {
    segmentsDirectory: segments,
    segmentSha256: present,
    generation,
    workers: options.workers,
    report: options.report,
  }
  // The values the plan's redactor removes from the planned fragments, which
  // the plan's generation and redactor fingerprint pin: the set the plan was
  // computed with.
  const known = redacting
    ? await collectKnownSecretValues({
        ...pass,
        planned,
        chosenSecrets: options.plan.chosenSecrets,
      })
    : undefined
  const removed = new Set<string>()
  const kept = new Set<string>()
  const replaced = new Map<string, string>()
  const sealed = await sealStagedConversationGeneration({
    root: options.root,
    createdAt: options.createdAt,
    parentGenerationId: generation.generationId,
    stage: async (stagedSegments) => {
      const hashes: string[] = []
      for await (const found of spreadConversationSegments({
        ...pass,
        task: 'rewrite',
        context: {
          stagedSegments,
          createdAt: options.createdAt,
          planned,
          values: known?.values,
          patterned: known?.patterned,
        },
      })) {
        for (const sha256 of found.kept) kept.add(sha256)
        for (const sha256 of found.removed) removed.add(sha256)
        for (const [from, to] of found.replaced) replaced.set(from, to)
        if (found.sha256 !== undefined) hashes.push(found.sha256)
      }
      return hashes
    },
  })
  const unmatched = [...planned].filter((sha256) => !removed.has(sha256))
  const unchanged = [...replaced]
    .filter(([from, to]) => from === to)
    .map(([from]) => from)
    .toSorted((left, right) => left.localeCompare(right))
  return {
    fromGenerationId: generation.generationId,
    generationId: sealed.generationId,
    segments: sealed.segments,
    fragmentsKept: kept.size,
    fragmentsRemoved: removed.size - unchanged.length,
    fragmentsReplaced: replaced.size - unchanged.length,
    unchanged,
    unmatched,
  }
}
