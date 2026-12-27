import { DATABASE_CLIENT_PASSWORD_PATTERN } from './constants/DATABASE_CLIENT_PASSWORD_PATTERN'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { isDatabaseClientPassword } from './isDatabaseClientPassword'
import { redactedValueEnd } from './redactedValueEnd'
import type { RedactedText } from './types/RedactedText'

/** Replace the password of `mysql -pV`, `mysqldump -pV` and `sshpass -p V`. */
export const redactDatabaseClientPasswords = (input: string): RedactedText => {
  const pieces: string[] = []
  let done = 0
  for (const match of input.matchAll(DATABASE_CLIENT_PASSWORD_PATTERN)) {
    const start = match.index + match[0].length
    if (start < done) continue
    const end = redactedValueEnd(input, start, {
      quote: match.groups?.['quote'],
      unquoted: UNQUOTED_VALUE_PATTERN,
      isSecret: isDatabaseClientPassword,
    })
    if (end === undefined) continue
    pieces.push(input.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + input.slice(done),
    redactions: pieces.length / 2,
  }
}
