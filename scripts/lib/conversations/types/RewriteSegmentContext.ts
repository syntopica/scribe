import type { PatternedEvents } from './PatternedEvents'

/** What a rewrite takes out of each segment, and where it stages the result. */
export interface RewriteSegmentContext {
  stagedSegments: string
  createdAt: string
  planned: ReadonlySet<string>
  /** A redaction's known values; without them the planned fragments are dropped. */
  values?: ReadonlySet<string> | undefined
  patterned?: PatternedEvents | undefined
}
