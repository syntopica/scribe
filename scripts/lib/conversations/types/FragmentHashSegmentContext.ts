import type { LeakScanSegmentContext } from './LeakScanSegmentContext'
import type { PlannedFragmentsContext } from './PlannedFragmentsContext'

/** What else to take from the entries while their hashes are read. */
export interface FragmentHashSegmentContext {
  /** Collect the secrets these fragments hold. */
  secretsOf?: PlannedFragmentsContext | undefined
  /** Name the fields that still leak what a redaction removed. */
  leaksOf?: LeakScanSegmentContext | undefined
}
