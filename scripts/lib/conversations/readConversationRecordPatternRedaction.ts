import { listRedactedSpans } from './listRedactedSpans'
import { redactSensitiveText } from './redactSensitiveText'
import type { ConversationRecord } from './types/ConversationRecord'
import type { ConversationRecordPatternRedaction } from './types/ConversationRecordPatternRedaction'

/**
 * Run the pattern redactor once over one record's title, workspace and events,
 * and keep everything a plan asks of that run.
 *
 * `redactions` is what `redactConversationRecord` counts without known values,
 * `spans` is `listRecordRedactedSpans`, and `rewritten` says a text changed.
 */
export const readConversationRecordPatternRedaction = (
  record: ConversationRecord,
): ConversationRecordPatternRedaction => {
  let redactions = 0
  let rewritten = false
  const spans = [
    record.title,
    record.workspace ?? '',
    ...record.events.map((event) => event.text),
  ].flatMap((text) => {
    const redacted = redactSensitiveText(text)
    redactions += redacted.redactions
    rewritten ||= redacted.text !== text
    return listRedactedSpans(text, redacted.text)
  })
  return { redactions, rewritten, spans }
}
