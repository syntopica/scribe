import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { promisify } from 'node:util'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { createConversationSegment } from './fixtures/createConversationSegment'
import { seedConversationSegmentArchive } from './fixtures/seedConversationSegmentArchive'
import { openConversationArchiveState } from './openConversationArchiveState'
import { validateConversationSegment } from './validators/validateConversationSegment'

void test('many copies of a growing conversation reduce in a heap that cannot hold them', async () => {
  // 40 copies of up to 4 MB add up to 82 MB; the heap allows 48.
  const program = `
    const { createGrowingConversationCopies } = await import('./fixtures/createGrowingConversationCopies.ts')
    const { materializeConversationFragmentSet } = await import('./materializeConversationFragmentSet.ts')
    const { record, conflicts } = materializeConversationFragmentSet(createGrowingConversationCopies(40, 100_000))
    console.log(JSON.stringify({ events: record.events.length, conflicts: conflicts.length }))
  `
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [
      '--max-old-space-size=48',
      '--import',
      'tsx',
      '--input-type=module',
      '--eval',
      program,
    ],
    { cwd: import.meta.dirname },
  )
  assert.deepEqual(JSON.parse(stdout), { events: 40, conflicts: 0 })
})

void test('a run that dies between storing and reducing is finished by the next open', async (context) => {
  const archive = await seedConversationSegmentArchive(context)
  const options = {
    statePath: archive.statePath,
    generation: archive.generation,
    segmentsDirectory: archive.segments,
  }
  const interrupted = await openConversationArchiveState(options)
  interrupted.state.clearPendingDeliveries(['c1'])
  const text = createConversationSegment(
    [
      createConversationFragment({ id: 'c1', events: 5 }),
      createConversationFragment({ id: 'c2', events: 2 }),
    ],
    archive.generation.generationId,
  )
  interrupted.state.addSegment({
    sha256: 'interrupted',
    entries: validateConversationSegment(text).entries,
    createdAt: '2026-09-01T10:00:00.000Z',
  })
  interrupted.state.close()

  const { state } = await openConversationArchiveState(options)
  try {
    assert.equal(state.conversation('c1')?.events.length, 5)
    assert.equal(state.conversation('c2')?.events.length, 2)
    assert.deepEqual(state.pendingDeliveries(), ['c1', 'c2'])
  } finally {
    state.close()
  }
})

void test('a record reduced from an older set is found by the daily check only', async (context) => {
  const archive = await seedConversationSegmentArchive(context, [
    createConversationFragment({ id: 'c1', events: 3 }),
    createConversationFragment({ id: 'c1', events: 5 }),
  ])
  const options = {
    statePath: archive.statePath,
    generation: archive.generation,
    segmentsDirectory: archive.segments,
  }
  const first = await openConversationArchiveState(options)
  assert.deepEqual(first.state.outdatedConversationIds(), [])
  first.state.clearPendingDeliveries(['c1'])
  first.state.close()
  // What a run interrupted before this check existed left behind.
  const database = new DatabaseSync(archive.statePath)
  database.exec(
    `UPDATE conversations SET record_json = json_set(record_json, '$.provenance.contentSha256', 'older')`,
  )
  database.close()

  const sameDay = await openConversationArchiveState(options)
  assert.deepEqual(sameDay.state.pendingDeliveries(), [])
  sameDay.state.setMeta('reductionsCheckedAt', '2026-09-01T10:00:00.000Z')
  sameDay.state.close()

  const nextDay = await openConversationArchiveState(options)
  try {
    assert.deepEqual(nextDay.state.pendingDeliveries(), ['c1'])
    assert.deepEqual(nextDay.state.outdatedConversationIds(), [])
  } finally {
    nextDay.state.close()
  }
})
