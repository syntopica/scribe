import { UNTIMED_REDACTION_MIN_LITERAL_LENGTH } from './constants/UNTIMED_REDACTION_MIN_LITERAL_LENGTH'
import { isRedactionOfText } from './isRedactionOfText'
import type { ConversationEvent } from './types/ConversationEvent'

/**
 * The archived redacted event that is `event` read with other patterns, if any.
 *
 * An event id hashes the text the patterns of its day left, so after a pattern
 * change the same line gets another id. Its time and the text around the
 * markers still tell which one it is.
 */
export const findArchivedRedaction = (
  event: ConversationEvent,
  redacted: readonly ConversationEvent[],
): ConversationEvent | undefined =>
  redacted.find(
    (archived) =>
      archived.role === event.role &&
      archived.kind === event.kind &&
      archived.timestamp === event.timestamp &&
      (event.timestamp !== undefined ||
        archived.text.replaceAll(/\[REDACTED:[a-z-]+\]/gu, '').trim().length >=
          UNTIMED_REDACTION_MIN_LITERAL_LENGTH) &&
      isRedactionOfText(archived.text, event.text),
  )
