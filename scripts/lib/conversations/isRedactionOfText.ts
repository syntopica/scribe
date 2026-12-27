/**
 * Whether replacing stretches of `text` by markers can give `redacted`.
 *
 * Case does not count: the redactor once wrote every `bearer` as `Bearer`.
 */
export const isRedactionOfText = (redacted: string, text: string) => {
  const original = text.toLowerCase()
  const literals = redacted.toLowerCase().split(/\[redacted:[a-z-]+\]/u)
  const first = literals.shift() ?? ''
  const last = literals.pop()
  if (last === undefined) return first === original
  if (!original.startsWith(first) || !original.endsWith(last)) return false
  let from = first.length
  for (const literal of literals) {
    const at = original.indexOf(literal, from)
    if (at === -1) return false
    from = at + literal.length
  }
  return from <= original.length - last.length
}
