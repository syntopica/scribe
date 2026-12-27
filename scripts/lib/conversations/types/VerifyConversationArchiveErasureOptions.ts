import type { ConversationErasurePlan } from './ConversationErasurePlan'

/** The plan an erasure applied and the generation it produced. */
export interface VerifyConversationArchiveErasureOptions {
  root: string
  plan: ConversationErasurePlan
  generationId: string
  /** Worker threads to read segments with. */
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
}
