/** `text` up to the first match of `pattern`, or whole without one. */
export const textBefore = (text: string, pattern: RegExp) => {
  const index = text.search(pattern)
  return index === -1 ? text : text.slice(0, index)
}
