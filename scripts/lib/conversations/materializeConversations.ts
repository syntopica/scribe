import { CONVERSATION_STATE_TRANSACTION_MS } from './constants/CONVERSATION_STATE_TRANSACTION_MS'
import type { ConversationArchiveState } from './ConversationArchiveState'

/**
 * Rematerialize many conversations in transactions bounded by time, handing
 * each result to `each` in the order given.
 */
export const materializeConversations = (
  state: Pick<ConversationArchiveState, 'materialize' | 'transaction'>,
  conversationIds: Iterable<string>,
  each: (
    conversationId: string,
    materialized: ReturnType<ConversationArchiveState['materialize']>,
  ) => void = () => undefined,
) => {
  const ids = [...conversationIds]
  let done = 0
  while (done < ids.length) {
    state.transaction(() => {
      const until = performance.now() + CONVERSATION_STATE_TRANSACTION_MS
      for (const id of ids.slice(done)) {
        each(id, state.materialize(id))
        done += 1
        if (performance.now() >= until) return
      }
    })
  }
}
