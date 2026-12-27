/**
 * A generation to scan, the redacted-away texts no fragment of it may hold,
 * and the conversations whose fields must not match the redactor at all.
 */
export interface ScanConversationGenerationForLeaksOptions {
  root: string
  generationId: string
  needles: ReadonlySet<string>
  conversationIds: ReadonlySet<string>
  /** Worker threads to read segments with. */
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
}
