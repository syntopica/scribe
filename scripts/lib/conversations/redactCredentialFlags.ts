import { CREDENTIAL_FLAG_PATTERN } from './constants/CREDENTIAL_FLAG_PATTERN'
import { credentialFlagValueEnd } from './credentialFlagValueEnd'
import { isNamedSecretLabel } from './isNamedSecretLabel'
import { isPasswordFlagMention } from './isPasswordFlagMention'
import { isPasswordLabel } from './isPasswordLabel'
import type { RedactedText } from './types/RedactedText'

/** Replace the value of `--password V`, `--api-key=V` and similar flags. */
export const redactCredentialFlags = (input: string): RedactedText => {
  const pieces: string[] = []
  let done = 0
  for (const match of input.matchAll(CREDENTIAL_FLAG_PATTERN)) {
    const start = match.index + match[0].length
    const { name = '', quote } = match.groups ?? {}
    if (start < done || !isNamedSecretLabel(name)) continue
    if (isPasswordLabel(name) && isPasswordFlagMention(match)) continue
    const end = credentialFlagValueEnd(input, start, { name, quote })
    if (end === undefined) continue
    pieces.push(input.slice(done, start), '[REDACTED:secret]')
    done = end
  }
  return {
    text: pieces.join('') + input.slice(done),
    redactions: pieces.length / 2,
  }
}
