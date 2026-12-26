/** A value read after a name and its separator. */
export interface NamedValue {
  label: string
  separator: string
  value: string
  quoted: boolean
  /** Where the value ends in its line. */
  end: number
}
