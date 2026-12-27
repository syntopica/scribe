/** The `-p` of `sshpass`, alone or bundled, and the quote that opens its value. */
export const SSHPASS_PASSWORD_PATTERN =
  /(?<=\s)-[Vehv]*p[ \t]*(?<quote>\\*["'`])?/gu
