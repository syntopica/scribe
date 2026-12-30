/**
 * A text before a value that speaks of a token, a key or a salt and of no
 * password. Only there can the value be a plain name: a person may choose
 * `correct-horse-battery-v2` as a password.
 */
export const NAME_VALUE_LABEL_PATTERN =
  /^(?!.*(?:pass|pwd|pwrd|clave|contrase|\bpin\b)).*(?:token|secret|key|salt)/isu
