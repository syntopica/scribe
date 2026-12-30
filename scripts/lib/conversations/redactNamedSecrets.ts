import { CREDENTIAL_WORD_PATTERN } from './constants/CREDENTIAL_WORD_PATTERN'
import { redactNamedSecretsInLine } from './redactNamedSecretsInLine'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the value after a name or label that names a credential: quoted keys,
 * lowercase and camelCase names, plain or bold labels.
 *
 * Only lines with a separator, or a PHP `define`, and a credential word are read, which keeps the
 * cost low.
 */
export const redactNamedSecrets = (input: string): RedactedText => {
  let redactions = 0
  const lines = input.split('\n').map((line) => {
    if (
      !/[:=]|define[ \t]*\(/iu.test(line) ||
      !CREDENTIAL_WORD_PATTERN.test(line)
    )
      return line
    const result = redactNamedSecretsInLine(line)
    redactions += result.redactions
    return result.text
  })
  return { text: lines.join('\n'), redactions }
}
