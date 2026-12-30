import { IDENTIFIER_KEY_LABEL_END_PATTERN } from './constants/IDENTIFIER_KEY_LABEL_END_PATTERN'
import { isNameValueShape } from './isNameValueShape'
import { isOpaqueTokenValue } from './isOpaqueTokenValue'
import { isOrdinaryValueShape } from './isOrdinaryValueShape'
import { isTechnicalTermValue } from './isTechnicalTermValue'

/**
 * Whether a removed value is a secret wherever else it appears.
 *
 * It is, unless the value or its label says otherwise: a missed secret stays
 * readable, a needless match only hides a word. Searching for every removed
 * value took 68,512 fragments that held no secret on 2026-12-27, nearly all of
 * them issue keys and slugs after a bare `key` and words any conversation
 * repeats; this rule takes about 2,700. After such a `key` only a random value
 * counts.
 */
export const isRecurringSecretValue = (value: string, before: string) =>
  isOpaqueTokenValue(value) ||
  (!IDENTIFIER_KEY_LABEL_END_PATTERN.test(before) &&
    !isOrdinaryValueShape(value) &&
    !isNameValueShape(value, before) &&
    !isTechnicalTermValue(value))
