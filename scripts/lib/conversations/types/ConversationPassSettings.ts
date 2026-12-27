import type { ConversationSegmentPass } from './ConversationSegmentPass'

/** How a caller wants a segment pass run. */
export type ConversationPassSettings = Pick<
  ConversationSegmentPass,
  'workers' | 'report'
>
