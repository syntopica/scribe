import { collectKnownSecretValues } from './collectKnownSecretValues'
import { conversationRedactorSha256 } from './conversationRedactorSha256'
import { conversationSealBucketCount } from './conversationSealBucketCount'
import { hashConversationSegmentSet } from './hashConversationSegmentSet'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { sealConversationRecordsAsGeneration } from './sealConversationRecordsAsGeneration'
import { spreadConversationSegments } from './spreadConversationSegments'
import { streamConversationErasureSurvivors } from './streamConversationErasureSurvivors'
import type { ApplyConversationArchiveErasureOptions } from './types/ApplyConversationArchiveErasureOptions'
import type { ConversationRecord } from './types/ConversationRecord'

/**
 * Write the generation a reviewed erasure plan describes, and select nothing.
 *
 * The plan is refused unless the archive is still exactly the corpus it was
 * computed from: same current generation, same segment set. Every surviving
 * fragment is rewritten into the base of a new generation, so no old segment
 * -- and no byte of an erased fragment -- is copied into it; segments captured
 * since the last generation are folded into that base as well.
 *
 * A redaction plan also streams each planned fragment again through the
 * current redactor, and its replacement is sealed in its place. A fragment the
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
  const replacements = redacting
    ? spreadConversationSegments({
        ...pass,
        task: 'replacement',
        context: {
          planned,
          values: await collectKnownSecretValues({
            ...pass,
            planned,
            chosenSecrets: options.plan.chosenSecrets,
          }),
        },
      })
    : undefined
  const removed = new Set<string>()
  const kept = new Set<string>()
  const replaced = new Map<string, string>()
  let current = new Map<string, ConversationRecord>()
  const sealed = await sealConversationRecordsAsGeneration({
    root: options.root,
    records: streamConversationErasureSurvivors({
      segmentsDirectory: segments,
      segmentSha256: present,
      generation,
      removing: planned,
      kept,
      removed,
      ...(replacements === undefined
        ? {}
        : {
            beforeSegment: async () => {
              const next = await replacements.next()
              if (next.done) throw new Error('a segment has no replacements')
              current = next.value
            },
            replace: (_record: ConversationRecord, sha256: string) => {
              const replacement = current.get(sha256)
              if (replacement === undefined)
                throw new Error(`fragment ${sha256} has no replacement`)
              return replacement
            },
            replaced,
          }),
    }),
    createdAt: options.createdAt,
    buckets:
      options.buckets ?? (await conversationSealBucketCount(segments, present)),
    parentGenerationId: generation.generationId,
    report: options.report,
  }).finally(async () => replacements?.return())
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
