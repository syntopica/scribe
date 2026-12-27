import { LABEL_TO_VALUE_SOURCE } from './LABEL_TO_VALUE_SOURCE'

/** A text that ends in a secret, token or API key label, right before the value. A bare `key` is not one. */
export const SECRET_LABEL_END_PATTERN = new RegExp(
  String.raw`(?:secret|token|(?:api|access|private)[-_ ]?key|credentials?|bearer|basic)${LABEL_TO_VALUE_SOURCE}`,
  'iu',
)
