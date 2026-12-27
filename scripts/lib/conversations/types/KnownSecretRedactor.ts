import type { RedactedText } from './RedactedText'
import type { TextRange } from './TextRange'

/**
 * Replaces every bounded copy of the archive's known removed values in a text,
 * and tells where in the given text they stood.
 */
export type KnownSecretRedactor = (
  text: string,
) => RedactedText & { ranges: TextRange[] }
