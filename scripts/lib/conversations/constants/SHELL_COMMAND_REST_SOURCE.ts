/**
 * The rest of a shell command after its name, up to a newline that no backslash
 * continues, a pipe, `;` or `&&` outside quotes. It never fails, so a pattern
 * that ends in it does not backtrack.
 */
export const SHELL_COMMAND_REST_SOURCE = [
  '(?:',
  [
    // A string between escaped quotes, whole, so a `;` inside it ends nothing.
    // shortcut: one longer than 1,024 characters is read piece by piece,
    // raise the bound if a real command needs it. The run of backslashes is
    // bounded too, or a long one without a quote takes quadratic time.
    String.raw`(?<escaped>\\{1,64}["'])(?:(?!\k<escaped>|\\[rn])[^\n]){0,1024}\k<escaped>`,
    // A continued line, escaped or real, and any other escape.
    String.raw`\\\\\\[rn]|\\\r?\n|\\[^rn\r\n]`,
    String.raw`"(?:\\[^\n]|[^"\\\n])*"|'[^'\n]*'`,
    String.raw`&(?!&)|[^\\\n|;&"']+|["']`,
  ].join('|'),
  ')*',
].join('')
