import type { ConversationFragmentReference } from './ConversationFragmentReference'

/** What the first pass of a plan found in one segment. */
export interface PlanScanSegmentResult {
  entries: ConversationFragmentReference[]
  matched: string[]
  redactable: string[]
  unredactable: string[]
  /** Known-secret candidates: credentials, held in memory only. */
  values: string[]
  /** Requested fragments the patterns do not change. */
  clean: string[]
  /** The clean fragments whose text the patterns altered without counting it. */
  rewritten: string[]
}
