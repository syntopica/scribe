import { conversationTitle } from './conversationTitle'
import type { ConversationRecord } from './types/ConversationRecord'

/**
 * A captured record, with every event the archive already holds redacted kept
 * as the archive holds it.
 *
 * Capture knows only the patterns. A redaction also removes words a person
 * pointed out and values found labelled elsewhere, and the original file still
 * holds them: read again, it would put them back. An event id is the hash of
 * its place and its text, and a redaction keeps it, so the same id with a
 * marker the capture lacks is that same text, redacted since.
 */
export const keepArchivedRedactions = (
  captured: ConversationRecord,
  archived: ConversationRecord | undefined,
): ConversationRecord => {
  const redacted = new Map(
    (archived?.events ?? [])
      .filter((event) => event.text.includes('[REDACTED:'))
      .map((event) => [event.id, event.text]),
  )
  const events = captured.events.map((event) => {
    const text = redacted.get(event.id)
    return text === undefined || text === event.text
      ? event
      : { ...event, text }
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
