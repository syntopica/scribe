import type { CredentialValueContext } from './CredentialValueContext'

/** The context of a value whose end is known. */
export interface DelimitedCredentialContext extends CredentialValueContext {
  /** Whether quotes or the end of the line close the value. */
  delimited: boolean
}
