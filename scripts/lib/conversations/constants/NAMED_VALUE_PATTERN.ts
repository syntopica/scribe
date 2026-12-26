/** An unquoted value after a name, which a comma or a closing brace ends. */
export const NAMED_VALUE_PATTERN =
  /(?:[^\s"'`,}\\]+|(?<=\\)[ \t]|\\(?![nrt"'\\]))*/uy
