/**
 * A long flag, or the name after `config set` (`wp`, `npm`, `redis-cli`) and its
 * options, its separator and the quote that opens its value.
 */
export const CREDENTIAL_FLAG_PATTERN = new RegExp(
  [
    String.raw`(?:(?<![\p{L}\p{N}_-])--|`,
    String.raw`(?<=\b(?:config[ \t]{1,8}set|CONFIG[ \t]{1,8}SET)[ \t]{1,8}(?:--\S{1,256}[ \t]{1,8}){0,4}["']?))`,
    String.raw`(?<name>[\p{L}_][\p{L}\p{N}_-]*)["']?(?:[ \t]+|=)`,
    String.raw`(?<quote>\\*["'${'`'}])?`,
  ].join(''),
  'gu',
)
