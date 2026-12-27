/**
 * `-p` with its value glued on, in a MySQL or MariaDB client command, or the
 * `-p` of `sshpass`, and the quote that opens the value.
 * shortcut: an option more than 200 characters after the command is not read,
 * raise the bound if a real command needs it.
 */
export const DATABASE_CLIENT_PASSWORD_PATTERN = new RegExp(
  [
    String.raw`(?:(?<![\p{L}\p{N}_-])|(?<=\\[nrt]))(?:sshpass[ \t]+-p[ \t]*|`,
    String.raw`(?:mysql[a-z]*|mariadb(?:-[a-z]+)*|mycli)(?=[ \t])`,
    String.raw`(?:\\\r?\n|[^\n|;&]){0,200}?(?<=\s)-p(?=\S))`,
    '(?<quote>\\\\*["\'`])?',
  ].join(''),
  'gu',
)
