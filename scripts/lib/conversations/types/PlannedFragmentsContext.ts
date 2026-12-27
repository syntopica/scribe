import type { ChosenSecretPassage } from './ChosenSecretPassage'

/** The fragments a plan names. */
export interface PlannedFragmentsContext {
  planned: ReadonlySet<string>
  /** Secrets a person pointed out by their place. */
  chosenSecrets?: readonly ChosenSecretPassage[] | undefined
}
