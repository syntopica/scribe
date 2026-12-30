import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { isCredentialValue } from './isCredentialValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isReferenceValueAt } from './isReferenceValueAt'

/**
 * Whether a table cell under or beside the credential name `label` holds a
 * credential rather than a reference, a note or a plain word.
 *
 * A cell in a code span is one value. In any other each word is judged, and
 * only one alone in its cell is read as a password, unless it is a plain word
 * such as "Required".
 */
export const isSecretTableCell = (cell: string, label: string) => {
  const content = cell.trim().replaceAll(/^\*\*|\*\*$/gu, '')
  const code = /^(?<fence>`+)(?<value>[^`]+)\k<fence>$/u.exec(content)
  const value = code?.groups?.['value']?.trim() ?? content
  if (QUOTED_REFERENCE_PATTERN.test(value)) return false
  const quoted = code !== null
  const words = quoted ? [value] : value.split(/[\s`]+/u)
  const password =
    isPasswordLabel(label.replaceAll(/[*`:]/gu, '').trim()) &&
    (quoted ||
      (words.length === 1 && !/^\p{L}\p{Ll}*(?:-\p{Ll}+)*$/u.test(value)))
  return words.some(
    (word) =>
      !isReferenceValueAt(word, 0) &&
      isCredentialValue(word, { quoted, password, delimited: password }),
  )
}
