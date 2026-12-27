import { DATABASE_CLIENT_COMMAND_PATTERN } from './constants/DATABASE_CLIENT_COMMAND_PATTERN'
import { DATABASE_CLIENT_PASSWORD_PATTERN } from './constants/DATABASE_CLIENT_PASSWORD_PATTERN'
import { SSHPASS_PASSWORD_PATTERN } from './constants/SSHPASS_PASSWORD_PATTERN'
import { redactDatabaseCommandPasswords } from './redactDatabaseCommandPasswords'
import type { RedactedText } from './types/RedactedText'

/** Replace the password of `mysql -pV`, `mysqldump -pV` and `sshpass -p V`. */
export const redactDatabaseClientPasswords = (input: string): RedactedText => {
  let redactions = 0
  const text = input.replace(DATABASE_CLIENT_COMMAND_PATTERN, (command) => {
    const result = redactDatabaseCommandPasswords(
      command,
      command.startsWith('sshpass')
        ? SSHPASS_PASSWORD_PATTERN
        : DATABASE_CLIENT_PASSWORD_PATTERN,
    )
    redactions += result.redactions
    return result.text
  })
  return { text, redactions }
}
