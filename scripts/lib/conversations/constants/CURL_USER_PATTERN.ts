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
    // Not into a marker, whose colon would read as the one before a password.
    String.raw`(?:(?<quote>\\*["'])(?:(?!\[REDACTED:)[^\r\n:"'\\]){0,256}`,
    String.raw`|(?:(?!\[REDACTED:)[^\s:"'\\]){0,256})`,
    String.raw`(?<close>\\*["'])?:(?<own>\\*["'])?`,
  ].join(''),
  'gu',
)
