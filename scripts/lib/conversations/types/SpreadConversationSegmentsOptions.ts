import type { ConversationSegmentPass } from './ConversationSegmentPass'
import type { ConversationSegmentTasks } from './ConversationSegmentTasks'

/** A segment pass, the task to run on each segment and what the task needs. */
export interface SpreadConversationSegmentsOptions<
  Task extends keyof ConversationSegmentTasks,
> extends ConversationSegmentPass {
  task: Task
  context: ConversationSegmentTasks[Task]['context']
}
