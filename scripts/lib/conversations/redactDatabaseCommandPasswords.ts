import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { isDatabaseClientPassword } from './isDatabaseClientPassword'
import { redactedValueEnd } from './redactedValueEnd'
import type { RedactedText } from './types/RedactedText'

/** Replace the value after every `option` of one database client command. */
export const redactDatabaseCommandPasswords = (
  command: string,
  option: RegExp,
): RedactedText => {
  const pieces: string[] = []
  let done = 0
  for (const match of command.matchAll(option)) {
    const start = match.index + match[0].length
    if (start < done) continue
    const end = redactedValueEnd(command, start, {
      quote: match.groups?.['quote'],
      unquoted: UNQUOTED_VALUE_PATTERN,
      isSecret: isDatabaseClientPassword,
    })
    if (end === undefined) continue
    pieces.push(command.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + command.slice(done),
    redactions: pieces.length / 2,
  }
}
