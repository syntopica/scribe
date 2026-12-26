/** What surrounds a value found after a credential name. */
export interface CredentialValueContext {
  /** Whether quotes enclose the value. */
  quoted: boolean
  /** Whether the name is a password word rather than a key or token one. */
  password: boolean
}
