import { LABEL_TO_VALUE_SOURCE } from './LABEL_TO_VALUE_SOURCE'

/**
 * A text that ends in a label that names an identifier as often as a secret:
 * `key: `, `"cacheKey": "`, `idempotency_key=`. An API, access, private or
 * secret key is not one, and neither is a variable such as `STRIPE_KEY`.
 */
export const IDENTIFIER_KEY_LABEL_END_PATTERN = new RegExp(
  String.raw`(?<!(?:[Aa][Pp][Ii]|[Aa]ccess|[Pp]rivate|[Ss]ecret)[-_ ]?)[Kk]eys?${LABEL_TO_VALUE_SOURCE}`,
  'u',
)
