import { isCodeExpressionValue } from './isCodeExpressionValue'
import { isCodeReferenceValue } from './isCodeReferenceValue'
import { isReferenceValueAt } from './isReferenceValueAt'
import { isVariableNameValue } from './isVariableNameValue'
import { trimTrailing } from './trimTrailing'

/** Once references have been ruled out, a password needs no token shape. */
export const isPasswordLiteral = (
  text: string,
  value: string,
  quoted: boolean,
  end: number,
) => {
  if (value === '' || /^(?:\*{3,}|\.{3,})$/u.test(value)) return false
  if (quoted) return true
  // An unquoted placeholder may contain spaces beyond this shell word.
  if (value.startsWith('<') && isReferenceValueAt(text, end - value.length))
    return false
  const bare = trimTrailing(value, ',')
  return !(
    isCodeExpressionValue(bare) ||
    isCodeReferenceValue(bare) ||
    isVariableNameValue(bare)
  )
}
