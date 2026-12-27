import { listRecordRedactedSecrets } from './listRecordRedactedSecrets'
import type { ConversationRecord } from './types/ConversationRecord'

/** Add to `values` every secret the pattern redactor removes from one record. */
export const addKnownSecretValues = (
  record: ConversationRecord,
  values: Set<string>,
) => {
  for (const secret of listRecordRedactedSecrets(record)) values.add(secret)
}
