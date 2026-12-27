/** The known values and the fragments the patterns left untouched. */
export interface PlanKnownSegmentContext {
  values: ReadonlySet<string>
  clean: ReadonlySet<string>
  rewritten: ReadonlySet<string>
}
