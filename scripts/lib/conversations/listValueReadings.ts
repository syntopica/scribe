import { VALUE_JOINER_PATTERN } from './constants/VALUE_JOINER_PATTERN'
import { textBefore } from './textBefore'

/**
 * The ways to read an unquoted value, any of which may be the credential: whole,
 * up to a shell escape and up to what is joined to it.
 *
 * The whole may read as code only because of what follows, as in `V\;x`, `V)&x`
 * or `V,KEY=$(cat f)`. A call keeps its bracket: `f()` is read as `f(`.
 */
export const listValueReadings = (value: string) => [
  value,
  textBefore(value, /\\/u),
  textBefore(value, VALUE_JOINER_PATTERN),
]
