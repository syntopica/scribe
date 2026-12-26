/** An unquoted password of `curl -u user:password`, which may hold a backtick. */
export const CURL_PASSWORD_PATTERN =
  /(?:[^\s"'\\]+|(?<=\\)[ \t]|\\(?![nrt"'\\]))*/uy
