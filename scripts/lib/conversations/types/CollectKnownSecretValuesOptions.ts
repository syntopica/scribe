import type { ConversationSegmentPass } from './ConversationSegmentPass'

/** The segments to read and the fragments whose values count. */
export interface CollectKnownSecretValuesOptions extends ConversationSegmentPass {
  planned: ReadonlySet<string>
}
