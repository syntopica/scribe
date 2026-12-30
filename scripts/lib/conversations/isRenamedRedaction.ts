import { UNTIMED_REDACTION_MIN_LITERAL_LENGTH } from './constants/UNTIMED_REDACTION_MIN_LITERAL_LENGTH'
import { isRedactionOfSameText } from './isRedactionOfSameText'
import { isRedactionOfText } from './isRedactionOfText'
import { plainTextLength } from './plainTextLength'
import type { ConversationEvent } from './types/ConversationEvent'

/**
 * Whether `archived` can be `event` with more of its text hidden.
 *
 * The archive may hold tool output and harness text as the user's: see
 * `isArchivedUserRoleForm`. An event that only hides more than the archive does
 * is no match: it puts nothing back, and its own text is the safer one. One that
 * hides more in one place and less in another is a match, or it would.
 */
export const isRenamedRedaction = (
  archived: ConversationEvent,
  event: ConversationEvent,
): boolean =>
  archived.kind === event.kind &&
  archived.timestamp === event.timestamp &&
  (archived.role === event.role ||
    (archived.role === 'user' &&
      (event.role === 'tool' || event.role === 'system'))) &&
  (event.timestamp !== undefined ||
    plainTextLength(archived.text) >= UNTIMED_REDACTION_MIN_LITERAL_LENGTH) &&
  (isRedactionOfText(archived.text, event.text) ||
    isRedactionOfSameText(archived.text, event.text))
