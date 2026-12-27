import type { ChosenSecretPassage } from './ChosenSecretPassage'

/** What a plan was asked for. */
export interface PlanScanSegmentContext {
  redacting: boolean
  requestedConversations: ReadonlySet<string>
  requestedFragments: ReadonlySet<string>
  /** Secrets a person pointed out by their place. */
  chosenSecrets?: readonly ChosenSecretPassage[] | undefined
}
