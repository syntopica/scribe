import { listRedactedSecrets } from './listRedactedSecrets'
import { redactSensitiveText } from './redactSensitiveText'
import type { ConversationRecord } from './types/ConversationRecord'

/** The secrets the current redactor takes out of one record's title, workspace and events (`listRedactedSecrets`). */
export const listRecordRedactedSecrets = (record: ConversationRecord) =>
  [
    record.title,
    record.workspace ?? '',
    ...record.events.map((event) => event.text),
  ].flatMap((text) => listRedactedSecrets(text, redactSensitiveText(text).text))
