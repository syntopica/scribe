import { isSecretTableLabel } from './isSecretTableLabel'

/**
 * The columns a table header says hold credentials, each with its label. Beside
 * a "Secret" that names them, the credentials are under the next "Value".
 */
export const secretTableColumns = (header: readonly string[]) => {
  const columns = new Map<number, string>()
  for (const [index, label] of header.entries()) {
    if (!isSecretTableLabel(label)) continue
    columns.set(index, label)
    if (/^[\s*`]*(?:value|valor)[\s*`]*$/iu.test(header[index + 1] ?? ''))
      columns.set(index + 1, label)
  }
  return columns
}
