/** What one pattern-redactor run over a record's texts found. */
export interface ConversationRecordPatternRedaction {
  redactions: number
  rewritten: boolean
  secrets: string[]
  /** Positions of the events the patterns find something in. */
  patterned: number[]
}
