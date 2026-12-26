/**
 * A quote with the backslashes that escape it. The lookbehind starts a run of
 * backslashes once, which keeps a long one linear.
 */
export const QUOTE_TOKEN_PATTERN = /(?<!\\)\\*["'`]/gu
