/** One stretch of a text the redactor replaced, as a bare value. */
export interface RemovedSpan {
  /** The kind named by the marker that took its place, such as `secret` or `private-key`. */
  kind: string
  /** The value, without the quotes and whitespace around it. */
  text: string
  /** The text just before it, where its label stands. */
  before: string
}
