/**
 * Whether a value without digits is still a password and not a word: it mixes
 * upper case, lower case and a symbol. One leading `*`, `$`, `-` or `¿` is
 * Markdown, a variable, a flag or a question, and `&amp;` is an entity.
 */
export const isDigitlessPasswordValue = (value: string) =>
  /\p{Lu}/u.test(value) &&
  /\p{Ll}/u.test(value) &&
  /^[^*¿¡$-].*[!@#$%^&*?+~]/u.test(value) &&
  !/&\w+;|=/u.test(value)
