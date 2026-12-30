import { createFragmentHashSegmentTask } from '../createFragmentHashSegmentTask'
import { createPlanKnownSegmentTask } from '../createPlanKnownSegmentTask'
import { createPlanScanSegmentTask } from '../createPlanScanSegmentTask'
import { createRedactedSecretsSegmentTask } from '../createRedactedSecretsSegmentTask'
import { createRedactionCheckSegmentTask } from '../createRedactionCheckSegmentTask'
import { createRewriteSegmentTask } from '../createRewriteSegmentTask'
import type { ConversationSegmentTaskFactories } from '../types/ConversationSegmentTaskFactories'

export const CONVERSATION_SEGMENT_TASKS: ConversationSegmentTaskFactories = {
  planScan: createPlanScanSegmentTask,
  planKnown: createPlanKnownSegmentTask,
  redactedSecrets: createRedactedSecretsSegmentTask,
  rewrite: createRewriteSegmentTask,
  redactionCheck: createRedactionCheckSegmentTask,
  fragmentHash: createFragmentHashSegmentTask,
}
