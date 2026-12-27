/** A segment worker's answer for one segment. */
export type ConversationSegmentWorkerReply =
  { ok: true; result: unknown } | { ok: false; message: string }
