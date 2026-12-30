import type { FragmentHashSegmentContext } from './FragmentHashSegmentContext'
import type { FragmentHashSegmentResult } from './FragmentHashSegmentResult'
import type { PlanKnownSegmentContext } from './PlanKnownSegmentContext'
import type { PlannedFragmentsContext } from './PlannedFragmentsContext'
import type { PlannedRedactionContext } from './PlannedRedactionContext'
import type { PlannedSecretsSegmentResult } from './PlannedSecretsSegmentResult'
import type { PlanScanSegmentContext } from './PlanScanSegmentContext'
import type { PlanScanSegmentResult } from './PlanScanSegmentResult'
import type { RedactionCheckSegmentResult } from './RedactionCheckSegmentResult'
import type { RewriteSegmentContext } from './RewriteSegmentContext'
import type { RewriteSegmentResult } from './RewriteSegmentResult'

/** What each per-segment task is given once and returns per segment. */
export interface ConversationSegmentTasks {
  planScan: { context: PlanScanSegmentContext; result: PlanScanSegmentResult }
  planKnown: { context: PlanKnownSegmentContext; result: string[] }
  redactedSecrets: {
    context: PlannedFragmentsContext
    result: PlannedSecretsSegmentResult
  }
  rewrite: { context: RewriteSegmentContext; result: RewriteSegmentResult }
  redactionCheck: {
    context: PlannedRedactionContext
    result: RedactionCheckSegmentResult
  }
  fragmentHash: {
    context: FragmentHashSegmentContext
    result: FragmentHashSegmentResult
  }
}
