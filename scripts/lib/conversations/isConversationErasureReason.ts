import type { ConversationErasurePlan } from './types/ConversationErasurePlan'

/** Whether a value read from a plan names a reason to erase. */
export const isConversationErasureReason = (
  value: unknown,
): value is ConversationErasurePlan['reason'] =>
  value === 'erasure' || value === 'redaction' || value === 'pack'
