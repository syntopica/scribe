import type { ConversationSource } from './ConversationSource'

export interface ConversationDiscoveryProblem {
  source: ConversationSource
  /** `source:path: reason`, the shape of every other skip. */
  message: string
}
