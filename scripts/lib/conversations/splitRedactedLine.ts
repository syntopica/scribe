/** A redacted line as its characters, each marker being one piece. */
export const splitRedactedLine = (line: string): string[] =>
  line.toLowerCase().match(/\[redacted:[a-z-]+\]|./gsu) ?? []
