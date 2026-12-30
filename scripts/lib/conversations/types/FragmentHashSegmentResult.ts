import type { LeakScanSegmentResult } from './LeakScanSegmentResult'
import type { PlannedSecretsSegmentResult } from './PlannedSecretsSegmentResult'

/** The fragments of one segment, or the problem that voided it. */
export interface FragmentHashSegmentResult extends PlannedSecretsSegmentResult {
  fragments: string[]
  leaks: LeakScanSegmentResult
  problem?: string
}
