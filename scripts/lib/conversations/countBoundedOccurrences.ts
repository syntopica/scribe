import { isBoundedOccurrence } from './isBoundedOccurrence'

/** How often `value` stands in `text` as a token of its own. */
export const countBoundedOccurrences = (text: string, value: string) => {
  let count = 0
  for (
    let at = text.indexOf(value);
    at !== -1;
    at = text.indexOf(value, at + 1)
  )
    if (isBoundedOccurrence(text, at, value.length)) count++
  return count
}
