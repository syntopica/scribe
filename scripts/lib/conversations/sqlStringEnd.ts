import { quotedValueEnd } from './quotedValueEnd'

/**
 * Where the SQL string at `start` closes, or `undefined` when nothing closes it.
 *
 * A doubled quote is a quote inside the string, unless `quote` itself is
 * doubled: then the string stands inside another one.
 */
export const sqlStringEnd = (text: string, start: number, quote: string) => {
  if (quote === "''") {
    const [line = ''] = text.slice(start, start + 256).split('\n', 1)
    const close = line.indexOf(quote)
    return close === -1 ? undefined : start + close
  }
  let end = quotedValueEnd(text, start, quote)
  while (end !== undefined && text.startsWith(quote + quote, end))
    end = quotedValueEnd(text, end + 2 * quote.length, quote)
  return end
}
