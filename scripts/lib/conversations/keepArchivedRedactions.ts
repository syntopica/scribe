import { conversationTitle } from './conversationTitle'
import { findArchivedRedaction } from './findArchivedRedaction'
import type { ConversationRecord } from './types/ConversationRecord'

/**
 * A captured record, with every event the archive already holds redacted kept
 * as the archive holds it.
 *
 * Capture knows only the patterns. A redaction also removes words a person
 * pointed out and values found labelled elsewhere, and the original file still
 * holds them: read again, it would put them back. An event id is the hash of
 * its place and its text, and a redaction keeps it, so the same id with a
 * marker the capture lacks is that same text, redacted since. An event captured
 * with other patterns has another id, and is found by its time and the text
 * around its markers; it takes the archived id, so it is not stored twice.
 */
export const keepArchivedRedactions = (
  captured: ConversationRecord,
  archived: ConversationRecord | undefined,
): ConversationRecord => {
  const archivedIds = new Set(archived?.events.map((event) => event.id))
  const capturedIds = new Set(captured.events.map((event) => event.id))
  const redacted = new Map(
    (archived?.events ?? [])
      .filter((event) => event.text.includes('[REDACTED:'))
      .map((event) => [event.id, event]),
  )
  // What no captured event claims by its id may be one of them, renamed.
  const unclaimed = new Map(
    [...redacted].filter(([id]) => !capturedIds.has(id)),
  )
  const events = captured.events.map((event) => {
    const kept = archivedIds.has(event.id)
      ? redacted.get(event.id)
      : findArchivedRedaction(event, [...unclaimed.values()])
    if (kept === undefined) return event
    unclaimed.delete(kept.id)
    return kept.id === event.id && kept.text === event.text
      ? event
      : { ...event, id: kept.id, text: kept.text }
  })
  const workspace = archived?.workspace?.includes('[REDACTED:')
    ? archived.workspace
    : captured.workspace
  if (
    workspace === captured.workspace &&
    events.every((event, index) => event === captured.events[index])
  )
    return captured
  return {
    ...captured,
    // The title is the first line a person wrote, so it holds what that held.
    title: conversationTitle(events, captured.title),
    events,
    ...(workspace === undefined ? {} : { workspace }),
  }
}
