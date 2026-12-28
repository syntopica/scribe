import { MAX_CONVERSATION_RECORD_BYTES } from './MAX_CONVERSATION_RECORD_BYTES'

/**
 * How many record characters one sealed segment carries before a second one
 * takes the rest. Half of V8's string ceiling leaves room for the ids and
 * hashes the segment adds, and any single record still fits.
 */
export const MAX_CONVERSATION_SEALED_SEGMENT_CHARACTERS =
  MAX_CONVERSATION_RECORD_BYTES
