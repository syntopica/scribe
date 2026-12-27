import type { ConversationEvent } from '../types/ConversationEvent'
import type { ConversationRecord } from '../types/ConversationRecord'

/** A record whose events are all that matters. */
export const recordWithEvents = (
  events: ConversationEvent[],
): ConversationRecord => ({
  schemaVersion: 2,
  id: 'fixture',
  source: 'claude-code',
  sourceId: 'fixture',
  title: 'fixture',
  events,
  provenance: {
    contentSha256: '0'.repeat(64),
    relativePath: ['fixture.jsonl'],
    redactions: 0,
  },
})
