/** The secrets of one segment's planned fragments, and the events the patterns change in each. */
export interface PlannedSecretsSegmentResult {
  secrets: string[]
  patterned: [string, number[]][]
}
