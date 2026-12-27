import { SHELL_COMMAND_REST_SOURCE } from './SHELL_COMMAND_REST_SOURCE'

/** A MySQL, MariaDB or `sshpass` command up to where the shell ends it. */
export const DATABASE_CLIENT_COMMAND_PATTERN = new RegExp(
  [
    String.raw`(?:(?<![\p{L}\p{N}_-])|(?<=\\[nrt]))`,
    String.raw`(?:mysql[a-z]*|mariadb(?:-[a-z]+)*|mycli|sshpass)(?=\s)`,
    SHELL_COMMAND_REST_SOURCE,
  ].join(''),
  'gu',
)
