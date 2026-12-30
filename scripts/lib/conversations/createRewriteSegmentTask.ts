import { CONVERSATION_BASE_GENERATION_ID } from './constants/CONVERSATION_BASE_GENERATION_ID'
import { copyConversationSegment } from './copyConversationSegment'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { hashConversationFragment } from './hashConversationFragment'
import { publishConversationSegment } from './publishConversationSegment'
import { redactPlannedConversationRecord } from './redactPlannedConversationRecord'
import { serializeConversationSegment } from './serializeConversationSegment'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { ConversationRecord } from './types/ConversationRecord'
import type { RewriteSegmentContext } from './types/RewriteSegmentContext'
import type { RewriteSegmentResult } from './types/RewriteSegmentResult'

/**
 * Stage one segment of the next generation from one segment of this one.
 *
 * Only the planned fragments are parsed; every other line is copied as it is. A
 * base segment that holds none is copied whole. A captured segment names its
 * generation in its header, so it is always written again as a base segment.
 */
export const createRewriteSegmentTask = (context: RewriteSegmentContext) => {
  const redactKnown =
    context.values === undefined
      ? undefined
      : createKnownSecretRedactor(context.values)
  return async (location: ConversationArchiveSegmentLocation) => {
    const lines = new Map<string, string>()
    const kept: string[] = []
    const fragments: ConversationRecord[] = []
    const removed: string[] = []
    const replaced: [string, string][] = []
    const header = await forEachConversationArchiveSegmentEntry(
      location,
      ({ fragmentSha256, record, hosts }) => {
        if (!context.planned.has(fragmentSha256)) {
          kept.push(fragmentSha256)
          fragments.push(hosts === undefined ? record : { ...record, hosts })
          return
        }
        removed.push(fragmentSha256)
        if (redactKnown === undefined) return
        // The hosts ride beside the record, where the serializer reads them.
        const replacement = redactPlannedConversationRecord(
          hosts === undefined ? record : { ...record, hosts },
          redactKnown,
          context.patterned?.get(fragmentSha256),
        )
        replaced.push([fragmentSha256, hashConversationFragment(replacement)])
        fragments.push(replacement)
      },
      {
        wanted: context.planned,
        skipped: (line, fragmentSha256) => {
          kept.push(fragmentSha256)
          lines.set(fragmentSha256, line)
        },
      },
    )
    const result: RewriteSegmentResult = { kept, removed, replaced }
    if (
      removed.length === 0 &&
      header.generationId === CONVERSATION_BASE_GENERATION_ID
    ) {
      await copyConversationSegment(
        location.segmentsDirectory,
        context.stagedSegments,
        location.sha256,
      )
      return { ...result, sha256: location.sha256 }
    }
    if (lines.size === 0 && fragments.length === 0) return result
    const published = await publishConversationSegment({
      segmentsDirectory: context.stagedSegments,
      text: serializeConversationSegment({
        fragments,
        kept: lines,
        generationId: CONVERSATION_BASE_GENERATION_ID,
        createdAt: context.createdAt,
      }),
    })
    return { ...result, sha256: published.sha256 }
  }
}
