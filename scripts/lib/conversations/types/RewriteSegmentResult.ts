/** The segment one segment was rewritten into, and what became of its fragments. */
export interface RewriteSegmentResult {
  /** Absent when nothing of the segment survives. */
  sha256?: string
  kept: string[]
  removed: string[]
  replaced: [string, string][]
}
