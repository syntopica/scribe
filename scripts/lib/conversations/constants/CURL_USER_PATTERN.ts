/**
 * The user of a `-u user:password` flag, which may be empty, and the quotes
 * around it.
 * shortcut: a user name longer than 256 characters is not matched, raise the
 * bound if one ever appears.
 */
export const CURL_USER_PATTERN = new RegExp(
  [
    String.raw`(?<![\p{L}\p{N}_-])`,
    String.raw`(?:-[A-Za-tv-z]*[uU][ \t]*|--(?:proxy-)?user(?:[ \t]+|=))=?`,
    // A marker counts whole: its own colon is not the one before the password.
    String.raw`(?:(?<quote>\\*["'])(?:\[REDACTED:[^\]\n]{1,64}\]|(?!\[REDACTED:)[^\r\n:"'\\]){0,256}`,
    String.raw`|(?:\[REDACTED:[^\]\n]{1,64}\]|(?!\[REDACTED:)[^\s:"'\\]){0,256})`,
    String.raw`(?<close>\\*["'])?:(?<own>\\*["'])?`,
  ].join(''),
  'gu',
)
