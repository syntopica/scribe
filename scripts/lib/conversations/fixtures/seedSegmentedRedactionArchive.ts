import { CONVERSATION_BASE_GENERATION_ID } from '../constants/CONVERSATION_BASE_GENERATION_ID'
import { initializeConversationArchiveGeneration } from '../initializeConversationArchiveGeneration'
import type { ConversationRecord } from '../types/ConversationRecord'
import type { TestCleanupContext } from '../types/TestCleanupContext'
import { createConversationFragment } from './createConversationFragment'
import { createConversationScratchDirectory } from './createConversationScratchDirectory'
import { createConversationSegment } from './createConversationSegment'
import { REDACTION_FIXTURE_SECRET } from './REDACTION_FIXTURE_SECRET'

/**
 * One segment per fragment: a labelled password, the same value pasted bare in
 * another conversation, one in an id no redaction can rewrite, clean ones.
 */
export const seedSegmentedRedactionArchive = async (
  context: TestCleanupContext,
) => {
  const fragments: ConversationRecord[] = [
    ['connect with password', REDACTION_FIXTURE_SECRET].join('='),
    `it was ${REDACTION_FIXTURE_SECRET} yesterday`,
    'nothing to see',
    ['password', 'another-made-up-value'].join('='),
    'still nothing',
  ].map((text, index) => {
    const base = createConversationFragment({
      id: `c${String(index)}`,
      events: 1,
    })
    return { ...base, events: base.events.map((e) => ({ ...e, text })) }
  })
  fragments.push(
    createConversationFragment({
      id: ['password', 'made-up-id-value-4f9c'].join('='),
      events: 1,
    }),
  )
  const root = await createConversationScratchDirectory(
    context,
    'conversation-state-',
  )
  await initializeConversationArchiveGeneration({
    root,
    baseSegments: fragments.map((fragment) =>
      createConversationSegment([fragment], CONVERSATION_BASE_GENERATION_ID),
    ),
    createdAt: '2026-08-31T23:00:00.000Z',
  })
  return { root, fragments, ids: fragments.map((fragment) => fragment.id) }
}
