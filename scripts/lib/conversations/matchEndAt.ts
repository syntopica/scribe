/**
 * Where a sticky `pattern` read from `start` ends, or `undefined` when it does
 * not match there. The text from `end` on is hidden from it.
 */
export const matchEndAt = (
  pattern: RegExp,
  text: string,
  start: number,
  end = text.length,
) => {
  pattern.lastIndex = start
  const match = pattern.exec(end < text.length ? text.slice(0, end) : text)
  return match === null ? undefined : start + match[0].length
}
