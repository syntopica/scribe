import { STATUS_WORD_LEFT_EDGE } from './STATUS_WORD_LEFT_EDGE'

/**
 * Where a prefixed token may start: anywhere but in the middle of a word.
 *
 * `\b` missed a token glued to an escape (`\n`, `%20`, `=3D`, `\x0a`, an ANSI
 * colour code), to an underscore or to a status word. It goes right after the token's first
 * character, which each lookbehind skips with its last `.`: a pattern that
 * opens with a literal is scanned fast.
 */
export const TOKEN_LEFT_EDGE = String.raw`(?:(?<![A-Za-z0-9].)|(?<=\\[ntr].)|(?<=%[0-9A-Fa-f]{2}.)|(?<==[0-9A-F]{2}.)|(?<=\\x[0-9A-Fa-f]{2}.)|(?<=\\u[0-9A-Fa-f]{4}.)|(?<=[\[;]m.)|(?<=[\[;]\dm.)|(?<=[\[;]\d\dm.)|(?<=[\[;]\d{3}m.)|(?<=${STATUS_WORD_LEFT_EDGE}.))`
