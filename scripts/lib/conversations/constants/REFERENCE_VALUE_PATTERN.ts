/**
 * A value that points at a secret, or stands for one, without being it; read
 * from `lastIndex`. A reference followed by more characters is not one: a
 * password may open like `$word` and go on past a terminator, as in `$ecret&V`.
 */
export const REFERENCE_VALUE_PATTERN = new RegExp(
  [
    String.raw`\$[A-Za-z_][\p{L}\p{N}_]*(?![\p{L}\p{N}_])`,
    String.raw`(?=$|\.?(?:\s|$)|["'${'`'}\\\]}]|[&;*,)>|]+(?![A-Za-z0-9&;*,)>|]))`,
    '|(?:',
    [
      String.raw`op://[^\s"'${'`'}\\]*`,
      String.raw`\$\{[\p{L}\p{N}_]*\}?\}?`,
      String.raw`\$\([^()\n]*\)`,
      String.raw`<[^<>\n]*>`,
      String.raw`\{\{[^{}\n]*\}?\}?`,
      String.raw`\[REDACTED:[^\]\n]*\]`,
    ].join('|'),
    String.raw`)(?=$|\.?(?:\s|$)|["'${'`'}\\,;)\]}|&*>])`,
  ].join(''),
  'uy',
)
