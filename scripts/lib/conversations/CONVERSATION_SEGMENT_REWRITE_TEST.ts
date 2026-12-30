import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { applyConversationArchiveErasure } from './applyConversationArchiveErasure'
import { CONVERSATION_BASE_GENERATION_ID } from './constants/CONVERSATION_BASE_GENERATION_ID'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { createConversationSegment } from './fixtures/createConversationSegment'
import { planErasureAgainstArchive } from './fixtures/planErasureAgainstArchive'
import { planRedactionAgainstArchive } from './fixtures/planRedactionAgainstArchive'
import { REDACTION_FIXTURE_SECRET } from './fixtures/REDACTION_FIXTURE_SECRET'
import { seedConversationSegmentArchive } from './fixtures/seedConversationSegmentArchive'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import { hashConversationFragment } from './hashConversationFragment'
import { initializeConversationArchiveGeneration } from './initializeConversationArchiveGeneration'
import { publishConversationSegment } from './publishConversationSegment'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { readConversationArchiveSegment } from './readConversationArchiveSegment'
import { readConversationRecordPatternRedaction } from './readConversationRecordPatternRedaction'
import { redactConversationRecord } from './redactConversationRecord'
import { redactPlannedConversationRecord } from './redactPlannedConversationRecord'
import { serializeConversationSegment } from './serializeConversationSegment'
import { verifyConversationArchiveErasure } from './verifyConversationArchiveErasure'

void test('a filtered read hands over the wanted entries and the other lines as they are', async (context) => {
  const awkward = createConversationFragment({
    id: 'quote" back\\slash "fragmentSha256":"',
    events: 1,
    title: 'line\u2028separator',
  })
  const plain = createConversationFragment({ id: 'b', events: 2 })
  const { segments, generation } = await seedConversationSegmentArchive(
    context,
    [awkward, plain],
  )
  const location = {
    segmentsDirectory: segments,
    generation,
    sha256: generation.baseSegmentSha256[0] ?? '',
  }
  const text = await fs.readFile(
    join(segments, `s_${location.sha256}.jsonl`),
    'utf8',
  )

  for (const record of [awkward, plain]) {
    const consumed: string[] = []
    const lines: string[] = []
    const hashes: string[] = []
    await forEachConversationArchiveSegmentEntry(
      location,
      (entry) => consumed.push(entry.conversationId),
      {
        wanted: new Set([hashConversationFragment(record)]),
        skipped: (line, sha256) => {
          lines.push(line)
          hashes.push(sha256)
        },
      },
    )
    const other = record === plain ? awkward : plain
    assert.deepEqual(consumed, [record.id])
    assert.deepEqual(hashes, [hashConversationFragment(other)])
    assert.ok(text.includes(`\n${lines.join('\n')}\n`))
  }
})

void test('only the segments a plan touches are written again', async (context) => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) =>
    createConversationFragment({ id, events: 1 }),
  )
  assert.ok(a && b && c && d)
  const { root } = await seedConversationSegmentArchive(context, [a])
  const before = await initializeConversationArchiveGeneration({
    root,
    baseSegments: [[a, b], [c], [d]].map((fragments) =>
      createConversationSegment(fragments, CONVERSATION_BASE_GENERATION_ID),
    ),
    createdAt: '2026-10-11T12:01:00.000Z',
  })
  const plan = await planErasureAgainstArchive({
    root,
    removeConversationIds: ['a', 'd'],
  })

  const applied = await applyConversationArchiveErasure({
    root,
    plan,
    createdAt: '2026-10-11T12:01:00.000Z',
  })

  // [a, b] is written again, [c] keeps its name and [d] leaves nothing.
  const untouched = applied.segments.filter((sha256) =>
    before.generation.baseSegmentSha256.includes(sha256),
  )
  assert.equal(applied.segments.length, 2)
  assert.equal(untouched.length, 1)
  assert.equal(applied.fragmentsKept, 2)
  assert.equal(applied.fragmentsRemoved, 2)
  const verified = await verifyConversationArchiveErasure({
    root,
    plan,
    generationId: applied.generationId,
  })
  assert.equal(verified.ok, true, JSON.stringify(verified))
})

void test('a replacement equal to a kept fragment is one entry with both hosts', async (context) => {
  const base = createConversationFragment({ id: 's', events: 1 })
  const leaked = {
    ...base,
    events: base.events.map((event) => ({
      ...event,
      text: ['connect with password', REDACTION_FIXTURE_SECRET].join('='),
    })),
  }
  // The value is found by its label and as a known value, and counted twice.
  const clean = redactConversationRecord(
    leaked,
    createKnownSecretRedactor([REDACTION_FIXTURE_SECRET]),
  )
  const { root, segments, generation } = await seedConversationSegmentArchive(
    context,
    [createConversationFragment({ id: 'other', events: 1 })],
  )
  await publishConversationSegment({
    segmentsDirectory: segments,
    text: serializeConversationSegment({
      fragments: [
        { ...leaked, hosts: ['peer-a'] },
        { ...clean, hosts: ['peer-b'] },
      ],
      generationId: generation.generationId,
      createdAt: '2026-10-11T12:01:00.000Z',
    }),
  })

  const applied = await applyConversationArchiveErasure({
    root,
    plan: await planRedactionAgainstArchive(root),
    createdAt: '2026-10-11T12:01:00.000Z',
  })

  const sealed = await readConversationArchiveGenerationManifest(
    root,
    applied.generationId,
  )
  const entries = await Promise.all(
    applied.segments.map(async (sha256) =>
      readConversationArchiveSegment({
        segmentsDirectory: sealed.segments,
        sha256,
        generation: sealed.generation,
      }),
    ),
  )
  assert.deepEqual(
    entries
      .flatMap((segment) => segment.entries)
      .filter((entry) => entry.conversationId === 's')
      .map(({ fragmentSha256, hosts }) => ({ fragmentSha256, hosts })),
    [
      {
        fragmentSha256: hashConversationFragment(clean),
        hosts: ['peer-a', 'peer-b'],
      },
    ],
  )
})

void test('the events a first pass found change nothing in the redaction', () => {
  const base = createConversationFragment({ id: 's', events: 4 })
  const texts = [
    ['connect with password', REDACTION_FIXTURE_SECRET].join('='),
    `it was ${REDACTION_FIXTURE_SECRET} yesterday`,
    ['  password', REDACTION_FIXTURE_SECRET].join('='),
    '  nothing to see ',
  ]
  const record = {
    ...base,
    events: base.events.map((event, index) => ({
      ...event,
      text: texts[index] ?? '',
    })),
  }
  const redactKnown = createKnownSecretRedactor([REDACTION_FIXTURE_SECRET])
  const { patterned } = readConversationRecordPatternRedaction(record)
  assert.deepEqual(patterned, [0, 2])
  assert.deepEqual(
    redactPlannedConversationRecord(record, redactKnown, patterned),
    redactConversationRecord(record, redactKnown),
  )
})
