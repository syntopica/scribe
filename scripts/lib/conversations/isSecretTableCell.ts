import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { isCredentialValue } from './isCredentialValue'
import { isPasswordLabel } from './isPasswordLabel'
import { isReferenceValueAt } from './isReferenceValueAt'

/**
 * Whether a table cell under or beside the credential name `label` holds a
 * credential rather than a reference, a note or plain words.
 *
 * Each code span is one value and may hold spaces; elsewhere each word is
 * judged, so a password with a note beside it is found too.
 */
export const isSecretTableCell = (cell: string, label: string) => {
  const password = isPasswordLabel(label.replaceAll(/[*`:]/gu, '').trim())
  const content = cell.trim().replaceAll(/^\*\*|\*\*$/gu, '')
  // Splitting at a group leaves the code spans at the odd places.
  return content.split(/`([^`]+)`/u).some((part, index) => {
    if (index % 2 === 1)
      return (
        !QUOTED_REFERENCE_PATTERN.test(part.trim()) &&
        isCredentialValue(part, { quoted: true, password, delimited: password })
      )
    if (/^<[^<>]*>$/u.test(part.trim())) return false
    const words = part
      // The vault and the item of a reference may hold spaces, its field not.
      .replaceAll(/op:\/\/[^/]+\/[^/]+(?:\/[^\s/]+)+/gu, ' ')
      .split(/[\s`]+/u)
      .filter(Boolean)
    return words.some(
      (word) =>
        // The dashes under a header, or a masked value.
        /[\p{L}\p{N}]/u.test(word) &&
        !isReferenceValueAt(word, 0) &&
        !(password && /^\(?\p{L}\p{Ll}*(?:-\p{Ll}+)*[),.;:]*$/u.test(word)) &&
        isCredentialValue(word, {
          quoted: false,
          password,
          delimited: password && words.length === 1,
        }),
    )
  })
}
