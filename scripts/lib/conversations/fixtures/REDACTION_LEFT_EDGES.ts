/** What may stand right before a token: nothing, an escape sequence, an encoded character. */
export const REDACTION_LEFT_EDGES: readonly string[] = [
  '',
  ' ',
  'line\\n',
  'line\\t',
  'line\\r',
  'name%20',
  'name=3D',
  '\\x0a',
  '\\u000a',
  '\u001b[32m',
  '\\x1b[1;32m',
  '_',
]
