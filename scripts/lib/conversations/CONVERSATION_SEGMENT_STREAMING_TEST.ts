import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { MAX_CONVERSATION_FILE_BYTES } from './constants/MAX_CONVERSATION_FILE_BYTES'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { createConversationSegment } from './fixtures/createConversationSegment'
import { ERASURE_FIXTURE_FRAGMENTS } from './fixtures/ERASURE_FIXTURE_FRAGMENTS'
import { seedConversationSegmentArchive } from './fixtures/seedConversationSegmentArchive'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { planConversationArchiveErasureFromRoot } from './planConversationArchiveErasureFromRoot'
import { publishConversationSegment } from './publishConversationSegment'
import { readConversationArchiveSegment } from './readConversationArchiveSegment'
import type { ConversationFragmentEntry } from './types/ConversationFragmentEntry'

void test('a streamed segment hands over exactly the entries a whole read returns', async (context) => {
  const { generation, segments } = await seedConversationSegmentArchive(
    context,
    Object.values(ERASURE_FIXTURE_FRAGMENTS),
  )
  const [sha256] = await listConversationArchiveSegments(segments)
  if (sha256 === undefined) throw new Error('the archive has no segment')
  const location = { segmentsDirectory: segments, sha256, generation }

  const streamed: ConversationFragmentEntry[] = []
  const header = await forEachConversationArchiveSegmentEntry(
    location,
    (entry) => streamed.push(entry),
  )
  const whole = await readConversationArchiveSegment(location)
  assert.deepEqual(streamed, whole.entries)
  assert.deepEqual(header, whole.header)
})

void test('a streamed segment refuses bytes that are not the ones it is named by', async (context) => {
  const { generation, segments } = await seedConversationSegmentArchive(
    context,
    Object.values(ERASURE_FIXTURE_FRAGMENTS),
  )
  const [sha256] = await listConversationArchiveSegments(segments)
  if (sha256 === undefined) throw new Error('the archive has no segment')
  const path = join(segments, `s_${sha256}.jsonl`)
  const text = await fs.readFile(path, 'utf8')
  const location = { segmentsDirectory: segments, sha256, generation }
  await fs.chmod(path, 0o600)

  await fs.writeFile(path, text.replace('event 0 of b', 'event 9 of b'))
  await assert.rejects(
    forEachConversationArchiveSegmentEntry(location, (entry) => entry),
    /hash does not match|payload does not match|does not hash to its own name/u,
  )

  // A header that still parses the same: only the hashes give the change away.
  await fs.writeFile(path, text.replace('"kind"', ' "kind"'))
  await assert.rejects(
    forEachConversationArchiveSegmentEntry(location, (entry) => entry),
    /does not hash to its own name|payload does not match/u,
  )

  await fs.writeFile(path, text.slice(0, -1))
  await assert.rejects(
    forEachConversationArchiveSegmentEntry(location, (entry) => entry),
    /does not end with a newline/u,
  )
})

void test('a streamed segment from another generation hands over no entry', async (context) => {
  const { generation, segments } = await seedConversationSegmentArchive(
    context,
    Object.values(ERASURE_FIXTURE_FRAGMENTS),
  )
  const stale = await publishConversationSegment({
    segmentsDirectory: segments,
    text: createConversationSegment(
      Object.values(ERASURE_FIXTURE_FRAGMENTS),
      'g-erased-yesterday',
    ),
  })
  let consumed = 0
  await assert.rejects(
    forEachConversationArchiveSegmentEntry(
      { segmentsDirectory: segments, sha256: stale.sha256, generation },
      () => {
        consumed++
      },
    ),
    /belongs to generation g-erased-yesterday/u,
  )
  assert.equal(consumed, 0)
})

void test('a streamed segment may hold a record larger than one provider file', async (context) => {
  const { generation, segments } = await seedConversationSegmentArchive(
    context,
    [
      createConversationFragment({
        id: 'large',
        events: 1,
        source: 'x'.repeat(MAX_CONVERSATION_FILE_BYTES + 1),
      }),
    ],
  )
  const [sha256] = await listConversationArchiveSegments(segments)
  if (sha256 === undefined) throw new Error('the archive has no segment')
  const ids: string[] = []
  await forEachConversationArchiveSegmentEntry(
    { segmentsDirectory: segments, sha256, generation },
    (entry) => ids.push(entry.conversationId),
  )
  assert.equal(ids.length, 1)
})

void test('a plan over a segment with a damaged footer reports no match', async (context) => {
  const { root, segments } = await seedConversationSegmentArchive(
    context,
    Object.values(ERASURE_FIXTURE_FRAGMENTS),
  )
  const [sha256] = await listConversationArchiveSegments(segments)
  if (sha256 === undefined) throw new Error('the archive has no segment')
  const path = join(segments, `s_${sha256}.jsonl`)
  const text = await fs.readFile(path, 'utf8')
  const plan = (matchedConversationIds: Set<string>) =>
    planConversationArchiveErasureFromRoot({
      root,
      createdAt: '2026-08-31T23:00:00.000Z',
      reason: 'erasure',
      removeConversationIds: [ERASURE_FIXTURE_FRAGMENTS.leaked.id],
      matchedConversationIds,
    })
  const matched = new Set<string>()
  await plan(matched)
  assert.equal(matched.size, 1)

  await fs.chmod(path, 0o600)
  await fs.writeFile(
    path,
    text.replace(
      /"payloadSha256":"[a-f0-9]{4}/u,
      '"payloadSha256":"0000',
    ),
  )
  const unproven = new Set<string>()
  await assert.rejects(plan(unproven), /payload does not match/u)
  assert.equal(unproven.size, 0)
})
