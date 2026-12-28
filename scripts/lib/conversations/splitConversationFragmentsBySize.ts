import { hashConversationFragment } from './hashConversationFragment'
import type { ConversationRecord } from './types/ConversationRecord'
import type { SizedConversationFragment } from './types/SizedConversationFragment'

/**
 * The fragments of one bucket, in groups that each serialize as one segment.
 *
 * Buckets are balanced by hash, not by size, so several huge records can meet
 * in one and pass V8's maximum string length. The split follows hash order and
 * keeps every copy of a fragment together, so the same fragments give the same
 * groups whatever order they arrived in.
 */
export const splitConversationFragmentsBySize = (
  fragments: readonly SizedConversationFragment[],
  limit: number,
): ConversationRecord[][] => {
  const total = fragments.reduce((sum, { characters }) => sum + characters, 0)
  if (total <= limit) return [fragments.map(({ record }) => record)]

  const copies = Map.groupBy(fragments, ({ record }) =>
    hashConversationFragment(record),
  )
  const groups: ConversationRecord[][] = []
  let used = Infinity
  for (const [, same] of [...copies].toSorted(([left], [right]) =>
    left.localeCompare(right),
  )) {
    const size = same.reduce((sum, { characters }) => sum + characters, 0)
    if (used + size > limit) {
      groups.push([])
      used = 0
    }
    groups.at(-1)?.push(...same.map(({ record }) => record))
    used += size
  }
  return groups
}
