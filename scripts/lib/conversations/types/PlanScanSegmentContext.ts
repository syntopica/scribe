/** What a plan was asked for. */
export interface PlanScanSegmentContext {
  redacting: boolean
  requestedConversations: ReadonlySet<string>
  requestedFragments: ReadonlySet<string>
}
