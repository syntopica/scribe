import type { ConversationErasurePlan } from './ConversationErasurePlan'

/** A reviewed erasure plan and the archive it is to be applied to. */
export interface ApplyConversationArchiveErasureOptions {
  root: string
  plan: ConversationErasurePlan
  createdAt: string
  buckets?: number
  /** Worker threads to read segments with. */
  workers?: number | undefined
  /** Receives one progress line per finished segment. */
  report?: ((line: string) => void) | undefined
}
