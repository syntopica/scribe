/**
 * A quoted value that, as a whole, points at a secret or stands for one. An
 * `op://` path may hold spaces.
 */
export const QUOTED_REFERENCE_PATTERN = new RegExp(
  `^(?:${[
    'op://.*',
    String.raw`\$[A-Za-z_][\p{L}\p{N}_]*`,
    String.raw`\$\{[\p{L}\p{N}_]*\}`,
    String.raw`\$\([^()\n]*\)`,
    String.raw`<[^<>\n]*>`,
    String.raw`\{\{[^{}\n]*\}\}`,
    String.raw`\[REDACTED:[^\]\n]*\]`,
  ].join('|')})$`,
  'u',
)
