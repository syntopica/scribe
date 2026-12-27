import { PASSWORD_LABEL_END_PATTERN } from './constants/PASSWORD_LABEL_END_PATTERN'
import { SECRET_LABEL_END_PATTERN } from './constants/SECRET_LABEL_END_PATTERN'
import { isOpaqueTokenValue } from './isOpaqueTokenValue'
import { isOrdinaryValueShape } from './isOrdinaryValueShape'
import { isShortTokenValue } from './isShortTokenValue'

/**
 * Whether a removed value is a secret wherever else it appears, judged by the
 * text before it and by its own shape.
 *
 * Searching for every removed value took 68,512 fragments that held no secret
 * on 2026-12-27: the product name after "passwords in", issue keys and slugs
 * after `key:`. A password label vouches for any value of no ordinary shape, a
 * secret or token label for a token, and a bare `key` only for a random one.
 */
export const isRecurringSecretValue = (value: string, before: string) =>
  isOpaqueTokenValue(value) ||
  (!isOrdinaryValueShape(value) &&
    (PASSWORD_LABEL_END_PATTERN.test(before) ||
      (SECRET_LABEL_END_PATTERN.test(before) && isShortTokenValue(value))))
