/** How much text a redacted text keeps besides its markers. */
export const plainTextLength = (redacted: string) =>
  redacted.replaceAll(/\[REDACTED:[a-z-]+\]/gu, '').trim().length
