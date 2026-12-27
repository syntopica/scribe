import type { ChosenSecretPassage } from './ChosenSecretPassage'
import type { ConversationSegmentPass } from './ConversationSegmentPass'

/** The segments to read and the fragments whose values count. */
export interface CollectKnownSecretValuesOptions extends ConversationSegmentPass {
  planned: ReadonlySet<string>
  /** Secrets a person pointed out by their place. */
  chosenSecrets?: readonly ChosenSecretPassage[] | undefined
}
