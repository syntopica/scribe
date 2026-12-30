import { UNTIMED_REDACTION_MIN_LITERAL_LENGTH } from './constants/UNTIMED_REDACTION_MIN_LITERAL_LENGTH'
import { plainTextLength } from './plainTextLength'
import type { ConversationEvent } from './types/ConversationEvent'

/**
 * Whether `archived` can be `event` captured on another day, before their texts
 * are compared.
 *
 * The archive may hold tool output and harness text as the user's: see
 * `isArchivedUserRoleForm`.
 */
export const canBeRenamedRedaction = (
  archived: ConversationEvent,
  event: ConversationEvent,
): boolean =>
  archived.kind === event.kind &&
  archived.timestamp === event.timestamp &&
  (archived.role === event.role ||
    (archived.role === 'user' &&
      (event.role === 'tool' || event.role === 'system'))) &&
  (event.timestamp !== undefined ||
    plainTextLength(archived.text) >= UNTIMED_REDACTION_MIN_LITERAL_LENGTH)
