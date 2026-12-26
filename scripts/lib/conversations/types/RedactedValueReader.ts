/** How the value after a credential name is read and judged. */
export interface RedactedValueReader {
  /** The quote that opens the value, with its backslashes, if any does. */
  quote: string | undefined
  /** A sticky pattern that reads an unquoted value. */
  unquoted: RegExp
  /** Whether what was read, which ends at `end`, is the credential. */
  isSecret: (value: string, quoted: boolean, end: number) => boolean
}
