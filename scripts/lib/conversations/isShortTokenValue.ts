import { characterClassChangeRate } from './characterClassChangeRate'
import { isUuidValue } from './isUuidValue'

/**
 * Whether a value under a secret, token or API key label is a token and not a
 * word of code: a UUID, or a short mix of characters without code punctuation.
 * `Uint8Array` after `messageSecret:` stood in 2,418 conversations.
 */
export const isShortTokenValue = (value: string) =>
  isUuidValue(value) ||
  (!/[()[\]{}<>\\|;,"'`$]/u.test(value) &&
    (value.match(/\d/gu)?.length ?? 0) >= 2 &&
    characterClassChangeRate(value) >= 0.25)
