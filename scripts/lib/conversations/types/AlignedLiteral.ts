/** A stretch a redaction left as it was, and where in the original it can stand. */
export interface AlignedLiteral {
  text: string
  /** The marker before it; the first stretch of a text has none. */
  marker: string
  /** The first and the last place it fits. They differ when it is ambiguous. */
  first: number
  last: number
}
