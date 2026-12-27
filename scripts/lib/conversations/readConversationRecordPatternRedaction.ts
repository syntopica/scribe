import { listRedactedSecrets } from './listRedactedSecrets'
import { redactSensitiveText } from './redactSensitiveText'
import type { ConversationRecord } from './types/ConversationRecord'
import type { ConversationRecordPatternRedaction } from './types/ConversationRecordPatternRedaction'

/**
 * Run the pattern redactor once over one record's title, workspace and events,
 * and keep everything a plan asks of that run.
 *
 * `redactions` is what `redactConversationRecord` counts without known values,
 * `secrets` is `listRecordRedactedSecrets`, and `rewritten` says a text changed.
 */
export const readConversationRecordPatternRedaction = (
  record: ConversationRecord,
): ConversationRecordPatternRedaction => {
  let redactions = 0
  let rewritten = false
  const secrets = [
    record.title,
    record.workspace ?? '',
    ...record.events.map((event) => event.text),
  ].flatMap((text) => {
    const redacted = redactSensitiveText(text)
    redactions += redacted.redactions
    rewritten ||= redacted.text !== text
    return listRedactedSecrets(text, redacted.text)
  })
  return { redactions, rewritten, secrets }
}
