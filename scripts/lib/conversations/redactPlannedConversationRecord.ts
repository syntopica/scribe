import { redactConversationRecord } from './redactConversationRecord'
import type { ConversationRecord } from './types/ConversationRecord'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'

/**
 * `redactConversationRecord` for a record whose `patterned` events
 * `readConversationRecordPatternRedaction` has already found.
 *
 * An event the patterns find nothing in and that holds no known value comes
 * back as it is, so only the others go through the redactor again.
 */
export const redactPlannedConversationRecord = (
  record: ConversationRecord,
  redactKnown: KnownSecretRedactor,
  patterned?: readonly number[],
): ConversationRecord => {
  if (patterned === undefined)
    return redactConversationRecord(record, redactKnown)
  const found = new Set(patterned)
  const entries = [...record.events.entries()].filter(
    ([index, { text }]) => found.has(index) || redactKnown(text).redactions > 0,
  )
  const searched = { ...record, events: entries.map(([, event]) => event) }
  const redacted = redactConversationRecord(searched, redactKnown)
  if (redacted === searched) return record
  const events = [...record.events]
  for (const [order, event] of redacted.events.entries()) {
    const entry = entries[order]
    if (entry !== undefined) events[entry[0]] = event
  }
  return { ...redacted, events }
}
