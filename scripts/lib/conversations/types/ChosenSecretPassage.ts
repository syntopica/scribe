/**
 * Where a secret stands that a person pointed out and no rule can tell from a
 * word. It names the place and never the value: a plan file is not a list of
 * credentials.
 */
export interface ChosenSecretPassage {
  fragmentSha256: string
  /** The event whose text holds it, from 0. */
  eventIndex: number
  /** The first character in that text, in UTF-16 units. */
  start: number
  length: number
}
