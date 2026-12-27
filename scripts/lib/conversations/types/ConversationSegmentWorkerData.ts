import type { ConversationArchiveGeneration } from './ConversationArchiveGeneration'
import type { ConversationSegmentTasks } from './ConversationSegmentTasks'

/** What a segment worker is started with. */
export interface ConversationSegmentWorkerData {
  task: keyof ConversationSegmentTasks
  context: unknown
  segmentsDirectory: string
  generation: ConversationArchiveGeneration
}
