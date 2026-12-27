/**
 * How often neighbouring characters of a value change between lower case,
 * upper case and digit, per character. A random token changes at every second
 * or third character; an identifier, a slug or a version seldom does.
 */
export const characterClassChangeRate = (value: string) =>
  [...value.matchAll(/(?=[a-z][A-Z\d]|[A-Z][a-z\d]|\d[A-Za-z])/gu)].length /
  value.length
