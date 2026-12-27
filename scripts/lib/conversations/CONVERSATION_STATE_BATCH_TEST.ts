import assert from 'node:assert/strict'
import test from 'node:test'
import { CONVERSATION_STATE_TRANSACTION_MS } from './constants/CONVERSATION_STATE_TRANSACTION_MS'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { seedConversationSegmentArchive } from './fixtures/seedConversationSegmentArchive'
import { materializeConversations } from './materializeConversations'
import { openConversationArchiveState } from './openConversationArchiveState'
import { verifyConversationSegmentArchive } from './verifyConversationSegmentArchive'

void test('a replay of many conversations materializes and marks every conversation', async (context) => {
  const total = 2001
  const archive = await seedConversationSegmentArchive(
    context,
    Array.from({ length: total }, (_, index) =>
      createConversationFragment({ id: `c${String(index)}`, events: 1 }),
    ),
  )
  const opened = await openConversationArchiveState({
    statePath: archive.statePath,
    generation: archive.generation,
    segmentsDirectory: archive.segments,
  })
  try {
    assert.equal(opened.state.counts().conversations, total)
    assert.equal(opened.state.counts().pending, total)
  } finally {
    opened.state.close()
  }

  const verified = await verifyConversationSegmentArchive({
    root: archive.root,
  })
  assert.equal(verified.ok, true)
  assert.equal(verified.conversations, total)
  assert.equal(verified.events, total)
})

void test('slow reductions commit between conversations, so another process can write', (context) => {
  let now = 0
  context.mock.method(performance, 'now', () => now)
  const batches: string[][] = []
  materializeConversations(
    {
      transaction: (work) => {
        batches.push([])
        return work()
      },
      materialize: (id) => {
        now += CONVERSATION_STATE_TRANSACTION_MS / 2
        batches.at(-1)?.push(id)
        return {
          record: createConversationFragment({ id, events: 1 }),
          conflicts: [],
        }
      },
    },
    ['c1', 'c2', 'c3', 'c4', 'c5'],
  )
  assert.deepEqual(batches, [['c1', 'c2'], ['c3', 'c4'], ['c5']])
})

void test('a state transaction rolls back as a whole, nested writes included', async (context) => {
  const archive = await seedConversationSegmentArchive(context)
  const opened = await openConversationArchiveState({
    statePath: archive.statePath,
    generation: archive.generation,
    segmentsDirectory: archive.segments,
  })
  try {
    opened.state.clearPendingDeliveries(['c1'])
    assert.throws(
      () =>
        opened.state.transaction(() => {
          opened.state.markPending(['c1'])
          throw new Error('interrupted')
        }),
      /interrupted/,
    )
    assert.deepEqual(opened.state.pendingDeliveries(), [])

    opened.state.transaction(() => {
      opened.state.markPending(['c1'])
    })
    assert.deepEqual(opened.state.pendingDeliveries(), ['c1'])
  } finally {
    opened.state.close()
  }
})
