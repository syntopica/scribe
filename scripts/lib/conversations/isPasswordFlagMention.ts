import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'

/** Keep the next flag and common help phrases. Quoting or '=' makes a value explicit. */
export const isPasswordFlagMention = (match: RegExpExecArray) => {
  if (!/\s$/u.test(match[0])) return false
  const { input, index } = match
  const start = index + match[0].length
  const before = input.slice(
    Math.max(0, index - JUDGED_VALUE_MAX_LENGTH),
    index,
  )
  const after = input.slice(start, start + JUDGED_VALUE_MAX_LENGTH)
  return (
    after.startsWith('--') ||
    /^is (?:required|optional|deprecated|missing|invalid)\b/u.test(after) ||
    (/\bthe[ \t]+$/iu.test(before) &&
      /^(?:flag|option|argument|parameter)\b/u.test(after)) ||
    (/\b(?:use|provide|pass|supply|set)[ \t]+$/iu.test(before) &&
      /^(?:to|in|for|when|instead|with)\s/u.test(after))
  )
}
