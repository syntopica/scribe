import { SQL_SPACE_SOURCE } from './SQL_SPACE_SOURCE'

/**
 * What stands before a quoted password in MySQL and PostgreSQL, and the
 * quote: `IDENTIFIED BY`, a user or role statement with `PASSWORD`, `SET
 * PASSWORD`. Inside a string, as in `EXECUTE '...'`, the quote is written
 * twice.
 */
export const SQL_PASSWORD_PATTERN = new RegExp(
  [
    String.raw`\b(?:IDENTIFIED(?:_WITH_\S{1,64})?_BY`,
    '(?:WITH|ENCRYPTED|LOGIN)_PASSWORD',
    String.raw`(?:CREATE|ALTER)_(?:USER|ROLE)_(?:(?!\b(?:IDENTIFIED|CREATE|ALTER)\b)[^;]){1,256}?_PASSWORD`,
    String.raw`SET_PASSWORD(?:_FOR_[^\s=]{1,256})?(?:_)?=)`,
  ]
    .join('|')
    .replaceAll('_', SQL_SPACE_SOURCE) +
    String.raw`(?:\s{0,8}PASSWORD)?(?:${SQL_SPACE_SOURCE})?\(?(?<quote>''(?=[^\s;,)'"\\<])|\\*["'])`,
  'giu',
)
