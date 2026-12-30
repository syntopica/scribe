import { listRedactedSecrets } from './listRedactedSecrets'
import { redactSensitiveText } from './redactSensitiveText'
import type { ConversationRecord } from './types/ConversationRecord'
import type { ConversationRecordPatternRedaction } from './types/ConversationRecordPatternRedaction'

/**
 * Run the pattern redactor once over one record's title, workspace and events,
 * and keep everything a later pass asks of that run.
 *
 * `redactions` is what `redactConversationRecord` counts without known values,
 * `secrets` is `listRecordRedactedSecrets`, `rewritten` says a text changed,
 * and `patterned` lets `redactPlannedConversationRecord` leave the patterns,
 * the costly part of a redaction, out of every other event.
 */
export const readConversationRecordPatternRedaction = (
  record: ConversationRecord,
): ConversationRecordPatternRedaction => {
  let redactions = 0
  let rewritten = false
  const patterned: number[] = []
  const secrets = [
    ...record.events.map((event) => event.text),
    record.title,
    record.workspace ?? '',
  ].flatMap((text, index) => {
    const redacted = redactSensitiveText(text)
    const changed = redacted.text !== text
    redactions += redacted.redactions
    rewritten ||= changed
    if ((changed || redacted.redactions > 0) && index < record.events.length)
      patterned.push(index)
    return listRedactedSecrets(text, redacted.text)
  })
  return { redactions, rewritten, secrets, patterned }
}
