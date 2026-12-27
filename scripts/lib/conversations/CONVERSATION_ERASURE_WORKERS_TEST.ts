import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { addKnownSecretValues } from './addKnownSecretValues'
import { applyConversationArchiveErasure } from './applyConversationArchiveErasure'
import { conversationSealBucketCount } from './conversationSealBucketCount'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { seedSegmentedRedactionArchive } from './fixtures/seedSegmentedRedactionArchive'
import { hashConversationFragment } from './hashConversationFragment'
import { listUnredactableConversationFields } from './listUnredactableConversationFields'
import { planConversationArchiveErasureFromRoot } from './planConversationArchiveErasureFromRoot'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { redactConversationRecord } from './redactConversationRecord'
import { sealConversationRecordsAsGeneration } from './sealConversationRecordsAsGeneration'
import { verifyConversationArchiveErasure } from './verifyConversationArchiveErasure'

void test('a plan over workers is the one a serial pass of the redactor makes', async (context) => {
  const archive = await seedSegmentedRedactionArchive(context)
  const values = new Set<string>()
  for (const record of archive.fragments) addKnownSecretValues(record, values)
  const redactKnown = createKnownSecretRedactor(values)
  const changed = archive.fragments
    .filter((r) => redactConversationRecord(r, redactKnown) !== r)
    .map((r) => r.id)
    .toSorted((left, right) => left.localeCompare(right))
  const unredactable = archive.fragments
    .filter(
      (record) =>
        listUnredactableConversationFields({
          kind: 'conversation-fragment',
          conversationId: record.id,
          fragmentSha256: hashConversationFragment(record),
          record,
        }).length > 0,
    )
    .map((record) => record.id)
  assert.equal(changed.length, 4)
  assert.deepEqual(changed.slice(0, 3), ['c0', 'c1', 'c3'])

  for (const workers of [1, 4]) {
    const found = new Set<string>()
    const lines: string[] = []
    const plan = await planConversationArchiveErasureFromRoot({
      root: archive.root,
      createdAt: '2026-10-18T12:00:00.000Z',
      reason: 'redaction',
      removeConversationIds: archive.ids,
      unredactableConversationIds: found,
      workers,
      report: (line) => lines.push(line),
    })
    assert.deepEqual(plan.conversationIds, changed)
    assert.deepEqual([...found], unredactable)
    assert.equal(lines.length, 12)
    assert.equal(lines[5], 'planScan: segment 6/6')

    const applied = await applyConversationArchiveErasure({
      root: archive.root,
      plan,
      createdAt: '2026-10-18T12:01:00.000Z',
      workers,
    })
    assert.equal(applied.fragmentsReplaced, 4)
    const verified = await verifyConversationArchiveErasure({
      root: archive.root,
      plan,
      generationId: applied.generationId,
      workers,
    })
    // The secret in an id stays, and verify says so.
    assert.equal(verified.fragmentsReplaced, 4)
    assert.equal(verified.secretsPresent?.length, 1)
    assert.ok(
      verified.problems.every((problem) => problem.includes('unredactable')),
      JSON.stringify(verified.problems),
    )
  }
})

void test('a segment a worker refuses fails the whole plan', async (context) => {
  const archive = await seedSegmentedRedactionArchive(context)
  const { segments } = await readConversationArchiveGeneration(archive.root)
  const [name] = await fs.readdir(segments)
  await fs.appendFile(join(segments, name ?? ''), 'tail\n')

  await assert.rejects(
    planConversationArchiveErasureFromRoot({
      root: archive.root,
      createdAt: '2026-10-18T12:00:00.000Z',
      reason: 'redaction',
      removeConversationIds: archive.ids,
      workers: 3,
    }),
    /segment/u,
  )
})

void test('a corpus past 32 segments of the usual size is sealed into more', async (context) => {
  const archive = await seedSegmentedRedactionArchive(context)
  const { segments } = await readConversationArchiveGeneration(archive.root)
  const sha256 = 'a'.repeat(64)
  const path = join(segments, `s_${sha256}.jsonl`)
  await fs.writeFile(path, '')

  assert.equal(await conversationSealBucketCount(segments, [sha256]), 32)
  await fs.truncate(path, 45e9)
  assert.equal(await conversationSealBucketCount(segments, [sha256]), 671)
})

void test('a record larger than a provider file is sealed', async (context) => {
  const { root } = await seedSegmentedRedactionArchive(context)
  const record = createConversationFragment({
    id: 'big',
    events: 1,
    title: 'x'.repeat(65 * 1024 * 1024),
  })

  const sealed = await sealConversationRecordsAsGeneration({
    root,
    records: (async function* () {
      yield await Promise.resolve(record)
    })(),
    createdAt: '2026-10-18T12:00:00.000Z',
    buckets: 2,
  })

  assert.equal(sealed.segments.length, 1)
})
