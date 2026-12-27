import type { ConversationRecord } from './ConversationRecord'
import type { FragmentHashSegmentResult } from './FragmentHashSegmentResult'
import type { LeakScanSegmentContext } from './LeakScanSegmentContext'
import type { LeakScanSegmentResult } from './LeakScanSegmentResult'
import type { PlanKnownSegmentContext } from './PlanKnownSegmentContext'
import type { PlannedFragmentsContext } from './PlannedFragmentsContext'
import type { PlannedRedactionContext } from './PlannedRedactionContext'
import type { PlanScanSegmentContext } from './PlanScanSegmentContext'
import type { PlanScanSegmentResult } from './PlanScanSegmentResult'
import type { RedactionCheckSegmentResult } from './RedactionCheckSegmentResult'

/** What each per-segment task is given once and returns per segment. */
export interface ConversationSegmentTasks {
  planScan: { context: PlanScanSegmentContext; result: PlanScanSegmentResult }
  planKnown: { context: PlanKnownSegmentContext; result: string[] }
  redactedSecrets: { context: PlannedFragmentsContext; result: string[] }
  replacement: {
    context: PlannedRedactionContext
    result: Map<string, ConversationRecord>
  }
  redactionCheck: {
    context: PlannedRedactionContext
    result: RedactionCheckSegmentResult
  }
  fragmentHash: { context: undefined; result: FragmentHashSegmentResult }
  leakScan: { context: LeakScanSegmentContext; result: LeakScanSegmentResult }
}
