/** What a leak scan looks for. */
export interface LeakScanSegmentContext {
  needles: ReadonlySet<string>
  conversationIds: ReadonlySet<string>
}
