/**
 * One character of an unquoted value, for a bounded reading. A backslash
 * belongs to the value unless it starts `\n`, `\r`, `\t`, `\"`, `\'` or `\\`.
 */
export const UNQUOTED_VALUE_CHARACTER =
  /(?:[^\s"'`\\]|(?<=\\)[ \t]|\\(?![nrt"'\\]))/u.source
