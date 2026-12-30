import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { assertConversationSegmentGeneration } from './assertConversationSegmentGeneration'
import { MAX_CONVERSATION_SEGMENT_LINE_BYTES } from './constants/MAX_CONVERSATION_SEGMENT_LINE_BYTES'
import { forEachLfLine } from './forEachLfLine'
import { parseConversationSegmentFooter } from './parseConversationSegmentFooter'
import { parseConversationSegmentHeader } from './parseConversationSegmentHeader'
import { readConversationSegmentLineSha256 } from './readConversationSegmentLineSha256'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { ConversationFragmentEntry } from './types/ConversationFragmentEntry'
import type { ConversationSegmentEntryFilter } from './types/ConversationSegmentEntryFilter'
import type { ConversationSegmentHeader } from './types/ConversationSegmentHeader'
import { validateConversationSegmentEntry } from './validators/validateConversationSegmentEntry'

/**
 * Hand each entry of one published segment to `consume`, one line at a time.
 *
 * The same claims `readConversationArchiveSegment` checks, without holding the
 * segment: a sealed segment of the live archive is about 480 MB, and reading
 * one whole -- text, payload copy and parsed entries at once -- took more than
 * the default heap (2026-11-06). The generation barrier is checked on the
 * header, before any entry is consumed; the payload hash, the entry count and
 * the hash of the bytes against the segment's name can only be checked at the
 * end, so they throw after the entries were consumed. A caller must therefore
 * treat a throw as voiding everything this call handed it.
 *
 * With a `filter`, an entry it does not want is counted and hashed with the
 * segment's bytes but neither parsed nor checked against its own hash, which is
 * most of the cost of a pass. Only a pass whose generation is also read in full
 * may use one.
 */
export const forEachConversationArchiveSegmentEntry = async (
  options: ConversationArchiveSegmentLocation,
  consume: (entry: ConversationFragmentEntry) => void,
  filter?: ConversationSegmentEntryFilter,
) => {
  const bytes = createHash('sha256')
  const payload = createHash('sha256')
  let header: ConversationSegmentHeader | undefined
  let previous: string | undefined
  let entries = 0
  await forEachLfLine(
    join(options.segmentsDirectory, `s_${options.sha256}.jsonl`),
    (line, ended) => {
      if (!ended) throw new Error('segment does not end with a newline')
      // A line is payload once another follows it; the last one is the footer.
      if (previous !== undefined) {
        payload.update(previous).update('\n')
        if (header === undefined) {
          header = parseConversationSegmentHeader(previous)
          assertConversationSegmentGeneration(
            header,
            options.sha256,
            options.generation,
          )
        } else {
          entries++
          const declared =
            filter === undefined
              ? undefined
              : readConversationSegmentLineSha256(previous)
          if (declared === undefined || filter?.wanted.has(declared))
            consume(
              validateConversationSegmentEntry(
                JSON.parse(previous),
                header.schemaVersion,
              ),
            )
          else filter?.skipped?.(previous, declared)
        }
      }
      previous = line
    },
    (chunk) => {
      bytes.update(chunk)
    },
    MAX_CONVERSATION_SEGMENT_LINE_BYTES,
  )
  if (header === undefined || previous === undefined)
    throw new Error('segment is missing its header or footer')
  const footer = parseConversationSegmentFooter(previous)
  if (payload.digest('hex') !== footer.payloadSha256) {
    throw new Error(
      'segment payload does not match the hash its footer declares',
    )
  }
  if (entries !== header.entryCount || entries !== footer.entryCount) {
    throw new Error('segment entry count disagrees with its header or footer')
  }
  if (bytes.digest('hex') !== options.sha256) {
    throw new Error(`segment ${options.sha256} does not hash to its own name`)
  }
  return header
}
