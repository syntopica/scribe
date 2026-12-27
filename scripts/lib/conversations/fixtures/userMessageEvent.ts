import type { ConversationEvent } from '../types/ConversationEvent'

/** A message a person wrote, with or without its time. */
export const userMessageEvent = (
  id: string,
  text: string,
  timestamp?: string,
): ConversationEvent => ({
  id,
  kind: 'message',
  role: 'user',
  text,
  ...(timestamp === undefined ? {} : { timestamp }),
})
