/** `text` without the trailing characters that `characters` holds. */
export const trimTrailing = (text: string, characters: string) => {
  let end = text.length
  while (end > 0 && characters.includes(text.charAt(end - 1))) end--
  return text.slice(0, end)
}
