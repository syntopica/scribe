/** The first match of a global `pattern` at or after `from`. */
export const searchFrom = (pattern: RegExp, text: string, from: number) => {
  pattern.lastIndex = from
  return pattern.exec(text)
}
