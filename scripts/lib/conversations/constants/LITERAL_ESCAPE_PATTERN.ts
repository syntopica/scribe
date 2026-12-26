/** A literal `\n`, `\t` or `\r` right before a flag, a `curl` or a name and its separator. */
export const LITERAL_ESCAPE_PATTERN = new RegExp(
  [
    String.raw`\\[ntr](?=--|curl[ \t]|`,
    String.raw`[\p{L}_][\p{L}\p{N}_.-]{0,32}(?: [\p{L}\p{N}_.-]{1,32}){0,4}`,
    String.raw`[ \t]{0,8}[:=])`,
  ].join(''),
  'gu',
)
