import { applyRedactionPattern } from './applyRedactionPattern'
import { GENERIC_TOKEN_PATTERNS } from './constants/GENERIC_TOKEN_PATTERNS'
import { VENDOR_TOKEN_PATTERNS } from './constants/VENDOR_TOKEN_PATTERNS'
import { redactAssignedSecrets } from './redactAssignedSecrets'
import { redactAtriumKeys } from './redactAtriumKeys'
import { redactBasicAuthorization } from './redactBasicAuthorization'
import { redactCredentialFlags } from './redactCredentialFlags'
import { redactCurlUserPasswords } from './redactCurlUserPasswords'
import { redactDatabaseClientPasswords } from './redactDatabaseClientPasswords'
import { redactEnvironmentSecretAssignments } from './redactEnvironmentSecretAssignments'
import { redactInlinePrivateKeys } from './redactInlinePrivateKeys'
import { redactLabelledInlineSecrets } from './redactLabelledInlineSecrets'
import { redactMarkdownTableSecrets } from './redactMarkdownTableSecrets'
import { redactNamedSecrets } from './redactNamedSecrets'
import { redactPrivateKeyBlocks } from './redactPrivateKeyBlocks'
import { redactSqlPasswords } from './redactSqlPasswords'
import { redactXmlElementSecrets } from './redactXmlElementSecrets'
import type { RedactedText } from './types/RedactedText'

/** Run every redaction rule over `input` once, in order. */
export const applyRedactionRules = (input: string): RedactedText => {
  let text = input
  let redactions = 0
  for (const rule of [
    redactPrivateKeyBlocks,
    redactNamedSecrets,
    redactAssignedSecrets,
    redactLabelledInlineSecrets,
    redactEnvironmentSecretAssignments,
    redactInlinePrivateKeys,
    redactBasicAuthorization,
    redactCurlUserPasswords,
    redactCredentialFlags,
    redactDatabaseClientPasswords,
    redactSqlPasswords,
    redactXmlElementSecrets,
    ...GENERIC_TOKEN_PATTERNS.map(
      ([pattern, replacement]) =>
        (value: string) =>
          applyRedactionPattern(value, pattern, replacement),
    ),
    // Before the vendor shapes: a Telegram token could start in a key's tail.
    redactAtriumKeys,
    ...VENDOR_TOKEN_PATTERNS.map(
      ([pattern, replacement]) =>
        (value: string) =>
          applyRedactionPattern(value, pattern, replacement),
    ),
    // Last, so that a cell with a known token keeps that token's marker.
    redactMarkdownTableSecrets,
  ]) {
    const result = rule(text)
    text = result.text
    redactions += result.redactions
  }
  return { text, redactions }
}
