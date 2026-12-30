/** Where to seal a generation, and what writes its base segments. */
export interface SealStagedConversationGenerationOptions {
  root: string
  createdAt: string
  /** The generation the new one is rewritten from, recorded in its manifest. */
  parentGenerationId?: string
  /** Writes the base segments into the directory and returns their hashes. */
  stage: (stagedSegments: string) => Promise<Iterable<string>>
}
