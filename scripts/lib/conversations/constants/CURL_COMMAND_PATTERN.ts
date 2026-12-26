/**
 * A `curl` command up to a newline that no backslash continues, a pipe, `;` or
 * `&&`.
 */
export const CURL_COMMAND_PATTERN = new RegExp(
  [
    String.raw`(?<![\p{L}\p{N}_-])curl(?![\p{L}\p{N}_-])(?:`,
    [
      // A continued line, escaped or real, and any other escape.
      String.raw`\\\\\\[rn]|\\\r?\n|\\[^rn\r\n]`,
      String.raw`"[^"\n]*"|'[^'\n]*'`,
      String.raw`&(?!&)|[^\\\n|;&"']+|["']`,
    ].join('|'),
    ')*',
  ].join(''),
  'gu',
)
