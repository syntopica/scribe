import { STATUS_WORD_LEFT_EDGE } from './STATUS_WORD_LEFT_EDGE'

/**
 * What ends right before a value though its last character is a letter or a
 * digit: an escape (`\n`, `%20`, `=3D`, `\x0a`, `\u000a`), an ANSI colour code,
 * a status word or a short option such as `-p`, whose value may follow without a space.
 */
export const GLUED_LEFT_EDGE_PATTERN = new RegExp(
  `(?:${[
    String.raw`\\[bfnrt]`,
    '%[0-9A-Fa-f]{2}',
    '=[0-9A-F]{2}',
    String.raw`\\x[0-9A-Fa-f]{2}`,
    String.raw`\\u[0-9A-Fa-f]{4}`,
    String.raw`[\[;]\d{0,3}m`,
    '(?<![A-Za-z0-9_-])-[A-Za-z]',
    STATUS_WORD_LEFT_EDGE,
  ].join('|')})$`,
  'u',
)
