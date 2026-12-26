import { addConversationEventForms } from './addConversationEventForms'
import { collectConversationEventVariants } from './collectConversationEventVariants'
import { deriveConversationFragmentSetProvenance } from './deriveConversationFragmentSetProvenance'
import { hashConversationFragment } from './hashConversationFragment'
import { mergeConversationHosts } from './mergeConversationHosts'
import { orderConversationEventsBySource } from './orderConversationEventsBySource'
import type { ConversationEventForms } from './types/ConversationEventForms'
import type { ConversationFragmentDigest } from './types/ConversationFragmentDigest'
import type { ConversationFragmentSet } from './types/ConversationFragmentSet'
import type { ConversationRecord } from './types/ConversationRecord'
import { upgradeConversationRecord } from './upgradeConversationRecord'

/**
 * Reduce every observed fragment of one conversation to a single record.
 *
 * A set operation, not a fold. `mergeConversationRecordFragments` is
 * commutative for a pair, but its provenance hash nests, so folding it over
 * three fragments gives an answer that depends on how they were grouped --
 * measured: `(a+b)+c` and `a+(b+c)` produce different provenance hashes for
 * the same three fragments. Two hosts that received them in different orders
 * would then disagree forever about a conversation they both hold completely,
 * and each import would see the other's record as changed. Here every field is
 * derived from the whole sorted set at once, so A then B, B then A, and A
 * twice all produce identical bytes.
 *
 * Fragments are upgraded before anything is read off them. A version 1 event
 * id is unqualified, so comparing the two schemas directly would carry the
 * same event twice under two ids.
 *
 * Fragments are read one at a time and only their digest is kept. A session
 * that is still growing leaves one full copy per capture: on 2026-12-26 two of
 * them held 26 and 21 copies, 1.2 to 1.5 GB each, and parsing a whole set at
 * once ran every capture out of heap.
 */
export const materializeConversationFragmentSet = (
  fragments: Iterable<ConversationRecord>,
): ConversationFragmentSet => {
  // Hosts are unioned over every input before identical fragments collapse
  // to one: two machines' readings of the same bytes are one fragment and two
  // observations, and the second must not vanish with the duplicate.
  let hosts: string[] | undefined
  const distinct = new Map<string, ConversationFragmentDigest>()
  const forms: ConversationEventForms = new Map()
  for (const fragment of fragments) {
    hosts = mergeConversationHosts(hosts, fragment.hosts)
    const upgraded = upgradeConversationRecord(fragment)
    const hash = hashConversationFragment(upgraded)
    const { events, ...record } = upgraded
    distinct.set(hash, { hash, record, eventIds: events.map(({ id }) => id) })
    addConversationEventForms(forms, events)
  }
  const ordered = [...distinct.values()].toSorted((left, right) =>
    left.hash.localeCompare(right.hash),
  )

  const first = ordered.at(0)
  if (first === undefined) {
    throw new Error('a conversation cannot be materialized from no fragments')
  }
  for (const { record } of ordered) {
    if (
      record.id !== first.record.id ||
      record.source !== first.record.source ||
      record.sourceId !== first.record.sourceId
    ) {
      throw new Error('cannot materialize unrelated conversation fragments')
    }
  }

  const eventIdsByFragment = ordered.map(({ eventIds }) => eventIds)
  const collected = collectConversationEventVariants(
    forms,
    eventIdsByFragment.flat(),
  )
  const conflicts = collected.conflicts
  const events = orderConversationEventsBySource(
    collected.events,
    eventIdsByFragment,
  )

  // Sorted apart from the events: source order can run against the clock.
  const timestamps = events
    .flatMap((event) =>
      event.timestamp === undefined ? [] : [event.timestamp],
    )
    .toSorted((left, right) => left.localeCompare(right))
  const startedAt =
    timestamps.at(0) ??
    ordered
      .flatMap(({ record }) =>
        record.startedAt === undefined ? [] : [record.startedAt],
      )
      .at(0)
  const updatedAt =
    timestamps.at(-1) ??
    ordered
      .flatMap(({ record }) =>
        record.updatedAt === undefined ? [] : [record.updatedAt],
      )
      .at(-1)
  const workspace = ordered
    .flatMap(({ record }) =>
      record.workspace === undefined ? [] : [record.workspace],
    )
    .at(0)

  return {
    record: {
      schemaVersion: first.record.schemaVersion,
      id: first.record.id,
      source: first.record.source,
      sourceId: first.record.sourceId,
      title: first.record.title,
      events,
      provenance: deriveConversationFragmentSetProvenance(ordered),
      ...(startedAt === undefined ? {} : { startedAt }),
      ...(updatedAt === undefined ? {} : { updatedAt }),
      ...(workspace === undefined ? {} : { workspace }),
      ...(hosts === undefined ? {} : { hosts }),
    },
    conflicts,
  }
}
