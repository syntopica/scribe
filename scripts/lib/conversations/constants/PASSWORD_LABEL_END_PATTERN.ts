import { LABEL_TO_VALUE_SOURCE } from './LABEL_TO_VALUE_SOURCE'

/** A text that ends in a password label, right before the value. */
export const PASSWORD_LABEL_END_PATTERN = new RegExp(
  String.raw`(?:pass(?:word|wd|phrase|code)?|pwd|contrase(?:ñ|n|\S{2})a|clave)${LABEL_TO_VALUE_SOURCE}`,
  'iu',
)
