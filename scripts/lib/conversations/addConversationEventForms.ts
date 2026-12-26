import type { ConversationEvent } from './types/ConversationEvent'
import type { ConversationEventForms } from './types/ConversationEventForms'

/**
 * Add one fragment's events to the forms seen so far. A form already held is
 * not stored again, so memory follows the distinct events of a conversation
 * and not the number of copies the archive holds of it.
 */
export const addConversationEventForms = (
  byId: ConversationEventForms,
  events: ConversationEvent[],
) => {
  for (const event of events) {
    const forms = byId.get(event.id) ?? new Map<string, ConversationEvent>()
    const bytes = JSON.stringify(event)
    if (!forms.has(bytes)) forms.set(bytes, event)
    byId.set(event.id, forms)
  }
}
