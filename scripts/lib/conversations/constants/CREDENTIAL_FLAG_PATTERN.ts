/** A long flag, its separator and the quote that opens its value. */
export const CREDENTIAL_FLAG_PATTERN =
  /(?<![\p{L}\p{N}_-])--(?<name>[\p{L}_][\p{L}\p{N}_-]*)(?:[ \t]+|=)(?<quote>\\*["'`])?/gu
