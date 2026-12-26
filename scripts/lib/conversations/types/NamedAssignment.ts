/** A name, its separator and where its value starts in a line. */
export interface NamedAssignment {
  label: string
  separator: string
  /** The quote that opens the value, with its backslashes, if any does. */
  quote: string | undefined
  start: number
}
