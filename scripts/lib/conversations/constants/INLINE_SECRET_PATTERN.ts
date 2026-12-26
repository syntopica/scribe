/**
 * A label of up to five words, a colon, then a token-shaped value, optionally
 * quoted or backticked. The label starts after a line start or a delimiter.
 * One start per token and no `_` between words, which the word class holds:
 * both backtracked badly. The closing quote is only looked at, so the match
 * ends with the value.
 * shortcut: a word longer than 4,096 characters is no label; unbounded, a word
 * of 20 MB overflowed the regex stack.
 */
export const INLINE_SECRET_PATTERN = new RegExp(
  [
    String.raw`(?<![\p{L}\p{N}_.()-])(?:(?![A-Za-z])[\p{L}\p{N}_.()-]){0,4096}`,
    String.raw`(?<label>[A-Za-z][\p{L}\p{N}_.()-]{0,4096}(?: [\p{L}\p{N}_.()-]{1,4096}){0,4})`,
    String.raw`\s*:\s*(?<quote>[${'`'}'"]?)`,
    String.raw`(?<value>(?!\[REDACTED:)[\w+/=.-]{16,})(?=\k<quote>)`,
  ].join(''),
  'gu',
)
