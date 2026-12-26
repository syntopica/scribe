/** How many times `part` appears in `text`. */
export const countOccurrences = (text: string, part: string) =>
  text.split(part).length - 1
