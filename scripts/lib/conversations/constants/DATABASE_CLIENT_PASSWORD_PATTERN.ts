/** `-p` with its value glued on, and the quote that opens the value. */
export const DATABASE_CLIENT_PASSWORD_PATTERN =
  /(?<=\s)-p(?=\S)(?<quote>\\*["'`])?/gu
