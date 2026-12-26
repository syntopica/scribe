/**
 * A run of `UNQUOTED_VALUE_CHARACTER`, read from `lastIndex`. Whole chunks at a
 * time: one repetition per character overflowed the regex stack on values of
 * several megabytes.
 */
export const UNQUOTED_VALUE_PATTERN =
  /(?:[^\s"'`\\]+|(?<=\\)[ \t]|\\(?![nrt"'\\]))*/uy
