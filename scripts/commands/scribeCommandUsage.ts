import type { ScribeCommand } from './types/ScribeCommand'

/** The text `scribe <command> --help` prints: its flags and what it does. */
export const scribeCommandUsage = (
  name: string,
  command: ScribeCommand,
): string =>
  [
    ...command.usage.map((flags) => `usage: scribe ${name} ${flags}`),
    '',
    command.summary,
  ].join('\n')
