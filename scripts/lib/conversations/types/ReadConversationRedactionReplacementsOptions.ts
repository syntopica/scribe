import type { ChosenSecretPassage } from './ChosenSecretPassage'

/** The generation a redaction plan was computed against, and what it planned. */
export interface ReadConversationRedactionReplacementsOptions {
  root: string
  generationId: string
  planned: ReadonlySet<string>
  /** Worker threads to read segments with. */
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
  /** Secrets a person pointed out by their place. */
  chosenSecrets?: readonly ChosenSecretPassage[] | undefined
}
