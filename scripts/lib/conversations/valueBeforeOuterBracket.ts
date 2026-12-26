import { countOccurrences } from './countOccurrences'

/**
 * `value` up to the first `)` or `]` that nothing in it opens and that a shell
 * escape or a line continuation follows, as in `(token V)\;`.
 */
export const valueBeforeOuterBracket = (value: string) => {
  for (const closer of value.matchAll(/(?<!\\)[)\]](?=\\(?![A-Za-z0-9]))/gu)) {
    const head = value.slice(0, closer.index + 1)
    const opener = closer[0] === ')' ? '(' : '['
    if (countOccurrences(head, closer[0]) > countOccurrences(head, opener))
      return head
  }
  return value
}
