import { createFragmentHashSegmentTask } from '../createFragmentHashSegmentTask'
import { createLeakScanSegmentTask } from '../createLeakScanSegmentTask'
import { createPlanKnownSegmentTask } from '../createPlanKnownSegmentTask'
import { createPlanScanSegmentTask } from '../createPlanScanSegmentTask'
import { createRedactedSpansSegmentTask } from '../createRedactedSpansSegmentTask'
import { createRedactionCheckSegmentTask } from '../createRedactionCheckSegmentTask'
import { createReplacementSegmentTask } from '../createReplacementSegmentTask'
import type { ConversationSegmentTaskFactories } from '../types/ConversationSegmentTaskFactories'

export const CONVERSATION_SEGMENT_TASKS: ConversationSegmentTaskFactories = {
  planScan: createPlanScanSegmentTask,
  planKnown: createPlanKnownSegmentTask,
  redactedSpans: createRedactedSpansSegmentTask,
  replacement: createReplacementSegmentTask,
  redactionCheck: createRedactionCheckSegmentTask,
  fragmentHash: createFragmentHashSegmentTask,
  leakScan: createLeakScanSegmentTask,
}
