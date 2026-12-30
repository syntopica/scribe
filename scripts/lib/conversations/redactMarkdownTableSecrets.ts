import { CREDENTIAL_WORD_PATTERN } from './constants/CREDENTIAL_WORD_PATTERN'
import { TABLE_ROW_PREFIX_PATTERN } from './constants/TABLE_ROW_PREFIX_PATTERN'
import { isSecretTableCell } from './isSecretTableCell'
import { isSecretTableLabel } from './isSecretTableLabel'
import { isTableSeparatorRow } from './isTableSeparatorRow'
import { secretTableColumns } from './secretTableColumns'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the credentials in Markdown tables: the cells under a header that
 * names one, and the cell after a name, as in `| Password | ... |`.
 *
 * Rows are split at escaped newlines too, since a tool result often holds a
 * whole table as one JSON string. Columns are counted from the opening pipe,
 * which each row of a table may have or leave out. Outside a table with a
 * header, only a line that opens with a pipe is a row: `cat token | tool` is a
 * command.
 */
export const redactMarkdownTableSecrets = (input: string): RedactedText => {
  if (!input.includes('|') || !CREDENTIAL_WORD_PATTERN.test(input))
    return { text: input, redactions: 0 }
  let redactions = 0
  let columns: ReadonlyMap<number, string> | undefined
  let header = { cells: 0, first: 0 }
  // The odd parts are the line breaks.
  const parts = input.split(/(\r?\n|(?<!\\)(?:\\+r)?\\+n)/u)
  const rows = parts.map((part, index) => {
    if (index % 2 === 1) return part
    const cells = part.split(/(?<!\\)\|/u)
    if (cells.length === 1) {
      columns = undefined
      return part
    }
    const next = (parts[index + 2] ?? '').split(/(?<!\\)\|/u)
    // A row of single dashes further down is a row of empty values.
    const isHeader = columns === undefined && isTableSeparatorRow(next)
    const opensWithPipe =
      TABLE_ROW_PREFIX_PATTERN.test(cells[0] ?? '') ||
      // Other text before a header, as in `Access: | Site | Password |`.
      (isHeader &&
        TABLE_ROW_PREFIX_PATTERN.test(next[0] ?? '') &&
        cells.length >= next.length)
    // A row cut like its header is counted like it, whatever stands before it.
    const first =
      !isHeader && columns !== undefined && cells.length === header.cells
        ? header.first
        : Number(opensWithPipe)
    if (isHeader) {
      columns = secretTableColumns(cells.slice(first))
      header = { cells: cells.length, first }
    }
    if (columns === undefined && !opensWithPipe) return part
    const underHeader = isHeader ? undefined : columns
    return cells
      .map((cell, position) => {
        const before = cells[position - 1] ?? ''
        const label = isSecretTableLabel(before)
          ? before
          : underHeader?.get(position - first)
        if (label === undefined || !isSecretTableCell(cell, label)) return cell
        redactions++
        return cell.replace(/\S(?:.*\S)?/su, '[REDACTED:secret]')
      })
      .join('|')
  })
  return { text: rows.join(''), redactions }
}
