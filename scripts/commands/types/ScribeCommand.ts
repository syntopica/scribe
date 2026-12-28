/** One `scribe` subcommand: what it does, and how to load the module that runs it. */
export interface ScribeCommand {
  readonly summary: string
  /** The flags it reads, one line per way of calling it. */
  readonly usage: readonly string[]
  readonly load: () => Promise<{ main: () => Promise<void> }>
}
