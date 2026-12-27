import type { ConversationRecord } from './types/ConversationRecord'
import type { KnownSecretRedactor } from './types/KnownSecretRedactor'

/**
 * Whether a record the patterns leave untouched still holds a known value in
 * its title, workspace or events.
 */
export const holdsKnownSecret = (
  record: ConversationRecord,
  redactKnown: KnownSecretRedactor,
) =>
  [
    record.title,
    record.workspace ?? '',
    ...record.events.map((event) => event.text),
  ].some((text) => redactKnown(text).redactions > 0)
