import { createFragmentHashSegmentTask } from '../createFragmentHashSegmentTask'
import { createLeakScanSegmentTask } from '../createLeakScanSegmentTask'
import { createPlanKnownSegmentTask } from '../createPlanKnownSegmentTask'
import { createPlanScanSegmentTask } from '../createPlanScanSegmentTask'
import { createRedactedSecretsSegmentTask } from '../createRedactedSecretsSegmentTask'
import { createRedactionCheckSegmentTask } from '../createRedactionCheckSegmentTask'
import { createReplacementSegmentTask } from '../createReplacementSegmentTask'
import type { ConversationSegmentTaskFactories } from '../types/ConversationSegmentTaskFactories'

export const CONVERSATION_SEGMENT_TASKS: ConversationSegmentTaskFactories = {
  planScan: createPlanScanSegmentTask,
  planKnown: createPlanKnownSegmentTask,
  redactedSecrets: createRedactedSecretsSegmentTask,
  replacement: createReplacementSegmentTask,
  redactionCheck: createRedactionCheckSegmentTask,
  fragmentHash: createFragmentHashSegmentTask,
  leakScan: createLeakScanSegmentTask,
}
