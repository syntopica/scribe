import type { PatternedEvents } from './PatternedEvents'

/** The generation a redaction plan was computed against, and what it planned. */
export interface ReadConversationRedactionReplacementsOptions {
  root: string
  generationId: string
  planned: ReadonlySet<string>
  /** What the redactor and a person's choices take out of those fragments. */
  secrets: ReadonlySet<string>
  /** The events the patterns change in them. */
  patterned: PatternedEvents
  /** Worker threads to read segments with. */
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
}
