export interface ConversationWalk {
  files: string[]
  /** What the walk could not see: folders it failed to read, or the file limit. */
  problems: { path: string; reason: string }[]
}
