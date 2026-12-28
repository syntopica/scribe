import assert from 'node:assert/strict'
import test from 'node:test'
import { LARGE_CONVERSATION_FRAGMENTS as RECORDS } from './fixtures/LARGE_CONVERSATION_FRAGMENTS'
import { seedSegmentedRedactionArchive } from './fixtures/seedSegmentedRedactionArchive'
import { hashConversationFragment } from './hashConversationFragment'
import { sealConversationRecordsAsGeneration } from './sealConversationRecordsAsGeneration'
import { splitConversationFragmentsBySize } from './splitConversationFragmentsBySize'
import type { ConversationRecord } from './types/ConversationRecord'

void test('a bucket past the segment limit is sealed as several segments', async (context) => {
  const ids: string[] = []
  for (const records of [RECORDS, [...RECORDS, ...RECORDS].toReversed()]) {
    const { root } = await seedSegmentedRedactionArchive(context)
    const sealed = await sealConversationRecordsAsGeneration({
      root,
      records: (async function* () {
        yield* await Promise.resolve(records)
      })(),
      createdAt: '2026-10-18T12:00:00.000Z',
      buckets: 1,
      segmentCharacters: 2000,
    })
    assert.equal(sealed.segments.length, 6)
    ids.push(sealed.generationId)
  }
  // Neither the order nor a repeated copy changes what is sealed.
  assert.equal(ids[0], ids[1])
})

void test('groups respect the limit and keep the copies of a fragment together', () => {
  const sized = (record: ConversationRecord) => ({ record, characters: 10 })
  const groups = splitConversationFragmentsBySize(
    [...RECORDS, ...RECORDS].map(sized),
    40,
  )
  assert.deepEqual(
    groups.map((group) => group.length),
    [4, 4, 4],
  )
  assert.equal(
    new Set(
      groups.flatMap((group) => [
        ...new Set(group.map(hashConversationFragment)),
      ]),
    ).size,
    6,
  )
  assert.equal(
    groups.reduce(
      (sum, group) => sum + new Set(group.map(hashConversationFragment)).size,
      0,
    ),
    6,
  )

  assert.equal(
    splitConversationFragmentsBySize(RECORDS.map(sized), 60).length,
    1,
  )
  assert.equal(
    splitConversationFragmentsBySize(RECORDS.map(sized), 5).length,
    6,
  )
})
