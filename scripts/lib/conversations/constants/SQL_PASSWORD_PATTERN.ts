/** What stands before a quoted password in MySQL and PostgreSQL, and the quote. */
export const SQL_PASSWORD_PATTERN = new RegExp(
  [
    String.raw`\b(?:IDENTIFIED(?: WITH \S{1,64})? BY`,
    '(?:WITH|ENCRYPTED|LOGIN) PASSWORD',
    String.raw`SET PASSWORD(?: FOR [^\s=]{1,256})? ?=)`,
  ].join('|') +
    String.raw`(?:[ \t]{0,8}PASSWORD)?[ \t]{0,8}\(?(?<quote>\\*["'])`,
  'giu',
)
