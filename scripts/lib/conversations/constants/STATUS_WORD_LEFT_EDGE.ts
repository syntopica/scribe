/**
 * A word a command prints right before a value: `${KEY:+set}$KEY` was meant to
 * show only whether a key exists, and glues the key to the word. `&4s` does the
 * same in a Google URL.
 */
export const STATUS_WORD_LEFT_EDGE = String.raw`(?:(?:(?<![A-Za-z0-9])|\\[ntr])(?:set|SET|yes|present|ok)|[?&!]\d{1,2}s)`
