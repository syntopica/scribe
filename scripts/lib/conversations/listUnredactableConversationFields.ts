import { isRedactableConversationField } from './isRedactableConversationField'
import { listConversationStringFields } from './listConversationStringFields'
import { listRecordRedactedSecrets } from './listRecordRedactedSecrets'
import { redactSensitiveText } from './redactSensitiveText'
import type { ConversationFragmentEntry } from './types/ConversationFragmentEntry'

/**
 * Fields of one entry that hold secret text the redactor cannot rewrite: ids,
 * `provenance.relativePath`, hosts and the like. A field counts when the
 * redactor's patterns match it, or when it repeats a secret the redactor takes
 * out of the record's title, workspace or events. Sorted paths.
 */
export const listUnredactableConversationFields = (
  entry: ConversationFragmentEntry,
  secrets: readonly string[] = listRecordRedactedSecrets(entry.record),
) => {
  return listConversationStringFields(entry, 'entry')
    .filter(
      ({ path, text }) =>
        !isRedactableConversationField(path) &&
        (redactSensitiveText(text).redactions > 0 ||
          secrets.some((secret) => text.includes(secret))),
    )
    .map(({ path }) => path)
    .toSorted((left, right) => left.localeCompare(right))
}
