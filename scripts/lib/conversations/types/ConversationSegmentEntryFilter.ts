/** The entries a pass over one segment parses, and where the others go. */
export interface ConversationSegmentEntryFilter {
  wanted: ReadonlySet<string>
  /** Receives each line left unparsed, and the fragment hash it declares. */
  skipped?: (line: string, fragmentSha256: string) => void
}
