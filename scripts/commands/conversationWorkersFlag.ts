import { flagValue } from '../lib/machine/cli/flagValue'

/** `--workers <n>`, or nothing for the default. Refuses anything else. */
export const conversationWorkersFlag = (argv: string[]) => {
  const value = flagValue(argv, '--workers')
  if (value === undefined) return
  if (!/^[1-9]\d?$/u.test(value))
    throw new Error('--workers must be a number from 1 to 99')
  return Number(value)
}
