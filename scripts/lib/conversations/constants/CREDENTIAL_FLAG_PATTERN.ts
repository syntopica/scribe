/**
 * A long flag, or the name after `config set` (`wp`, `npm`, `redis-cli`), its
 * separator and the quote that opens its value.
 */
export const CREDENTIAL_FLAG_PATTERN =
  /(?:(?<![\p{L}\p{N}_-])--|(?<=\b(?:config set|CONFIG SET) ))(?<name>[\p{L}_][\p{L}\p{N}_-]*)(?:[ \t]+|=)(?<quote>\\*["'`])?/gu
