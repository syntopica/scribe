/** Whether replacing stretches of `original` by markers can give `redacted`. */
export const isRedactionOfText = (redacted: string, original: string) => {
  const literals = redacted.split(/\[REDACTED:[a-z-]+\]/u)
  const first = literals.shift() ?? ''
  const last = literals.pop()
  if (last === undefined) return redacted === original
  if (!original.startsWith(first) || !original.endsWith(last)) return false
  let from = first.length
  for (const literal of literals) {
    const at = original.indexOf(literal, from)
    if (at === -1) return false
    from = at + literal.length
  }
  return from <= original.length - last.length
}
