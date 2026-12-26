/**
 * A `curl` command up to a newline that no backslash continues, a pipe, `;` or
 * `&&`.
 */
export const CURL_COMMAND_PATTERN = new RegExp(
  [
    String.raw`(?<![\p{L}\p{N}_-])curl(?![\p{L}\p{N}_-])(?:`,
    [
      // A string between escaped quotes, whole, so a `;` inside it ends nothing.
      // shortcut: one longer than 1,024 characters is read piece by piece,
      // raise the bound if a real command needs it.
      String.raw`(?<escaped>\\+["'])(?:(?!\k<escaped>|\\[rn])[^\n]){0,1024}\k<escaped>`,
      // A continued line, escaped or real, and any other escape.
      String.raw`\\\\\\[rn]|\\\r?\n|\\[^rn\r\n]`,
      String.raw`"(?:\\[^\n]|[^"\\\n])*"|'[^'\n]*'`,
      String.raw`&(?!&)|[^\\\n|;&"']+|["']`,
    ].join('|'),
    ')*',
  ].join(''),
  'gu',
)
