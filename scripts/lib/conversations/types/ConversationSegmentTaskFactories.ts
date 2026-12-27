import type { ConversationArchiveSegmentLocation } from './ConversationArchiveSegmentLocation'
import type { ConversationSegmentTasks } from './ConversationSegmentTasks'

/** Builds each task once per worker from its context. */
export type ConversationSegmentTaskFactories = {
  [Task in keyof ConversationSegmentTasks]: (
    context: ConversationSegmentTasks[Task]['context'],
  ) => (
    location: ConversationArchiveSegmentLocation,
  ) => Promise<ConversationSegmentTasks[Task]['result']>
}
