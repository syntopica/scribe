import { characterClassChangeRate } from './characterClassChangeRate'

/**
 * Whether a value under a credential label reads as a file path.
 *
 * Base64 holds slashes too: more than half of random 16-character passwords
 * with two of them passed for a path (2026-12-27) and stayed readable in their
 * bare copies. A path seldom changes character class, and one with upper case,
 * lower case and digits nearly always ends in a file extension. The archive
 * writes the home folder as `[HOME]`.
 */
export const isPathShapedValue = (value: string) => {
  const bare = value.replace(/^\[HOME\]/u, '~')
  if (characterClassChangeRate(bare) >= 0.35) return false
  const extension = /\.[a-z\d]{1,5}$/u.test(value)
  if (/^[~/]/u.test(bare) || (/^\.{1,2}\//u.test(value) && extension))
    return true
  const mixed = [/[a-z]/u, /[A-Z]/u, /\d/u].every((part) => part.test(value))
  return /\/.*\//u.test(value) && (extension || !mixed)
}
