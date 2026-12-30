/**
 * Whether the cells of a line are the dashes under a Markdown table header.
 *
 * What stands before the first pipe does not count: captured file reads put a
 * line number there.
 */
export const isTableSeparatorRow = (cells: readonly string[]) => {
  const [, ...columns] = cells.map((cell) => cell.trim())
  return (
    columns.some((cell) => cell !== '') &&
    columns.every((cell) => /^(?::?-+:?)?$/u.test(cell))
  )
}
