/** The fragments a plan names and the values known from them. */
export interface PlannedRedactionContext {
  planned: ReadonlySet<string>
  values: ReadonlySet<string>
}
