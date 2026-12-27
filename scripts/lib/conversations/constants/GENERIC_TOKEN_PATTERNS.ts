import { TOKEN_LEFT_EDGE } from './TOKEN_LEFT_EDGE'
import { TOKEN_RIGHT_EDGE } from './TOKEN_RIGHT_EDGE'

/**
 * Bearer headers, AWS, GitHub, `sk-` and Slack tokens and URL credentials,
 * applied before the vendor shapes.
 *
 * The URL one has no left edge, since the scheme stays whatever touches it; its
 * bound keeps a run of `://` linear. What stays, such as `bearer  `, stays as
 * written: `alignRedactedText` looks for it in the original.
 */
export const GENERIC_TOKEN_PATTERNS: readonly (readonly [RegExp, string])[] = [
  [
    new RegExp(
      String.raw`([Bb]${TOKEN_LEFT_EDGE}[Ee][Aa][Rr][Ee][Rr]\s+)(?!\[REDACTED:)\S{16,}`,
      'gu',
    ),
    '$1[REDACTED:token]',
  ],
  [
    new RegExp(
      `A${TOKEN_LEFT_EDGE}(?:KIA|SIA)[A-Z0-9]{16}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:aws-access-key]',
  ],
  [
    new RegExp(`g${TOKEN_LEFT_EDGE}h[oprsu]_[A-Za-z0-9]{20,}`, 'gu'),
    '[REDACTED:token]',
  ],
  [
    new RegExp(`s${TOKEN_LEFT_EDGE}k-[A-Za-z0-9_-]{20,}`, 'gu'),
    '[REDACTED:token]',
  ],
  [
    new RegExp(`x${TOKEN_LEFT_EDGE}ox[baprs]-[A-Za-z0-9-]{10,}`, 'gu'),
    '[REDACTED:token]',
  ],
  [
    /(?<=[A-Za-z0-9+.-]):\/\/(?!\[REDACTED:)[^\s@]{1,4096}@/gu,
    '://[REDACTED:credentials]@',
  ],
]
