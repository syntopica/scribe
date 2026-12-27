import type { ConversationFragmentReference } from './ConversationFragmentReference'

/** The first pass of a plan, merged over every segment. */
export interface ConversationPlanScan {
  entries: ConversationFragmentReference[]
  matched: Set<string>
  redactable: Set<string>
  unredactable: Set<string>
  /** Known-secret candidates: credentials, held in memory only. */
  values: Set<string>
  clean: Set<string>
  rewritten: Set<string>
}
