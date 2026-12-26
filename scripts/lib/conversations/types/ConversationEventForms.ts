import type { ConversationEvent } from './ConversationEvent'

/** Every distinct byte form seen of each event, by event id and then bytes. */
export type ConversationEventForms = Map<string, Map<string, ConversationEvent>>
