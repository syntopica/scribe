import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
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
  // An alternate reading may omit a closing bracket or stop at a space.
  const start = end - value.length
  if (
    (value.startsWith('<') || value.startsWith('[')) &&
    isReferenceValueAt(text, start)
  )
    return false
  const token = text.slice(start, start + JUDGED_VALUE_MAX_LENGTH)
  if (token.startsWith('$(') || token.startsWith('[HOME]/')) return false
  const access =
    /^[A-Za-z_$][\w.$]*\([^()\n]*\)/u.exec(token) ??
    /^[A-Za-z_$][\w.$]*\[(?:\d+|[A-Z_]\w*|["'][^"'\n]+["'])\]/u.exec(token)
  if (
    access !== null &&
    /^(?:\.[A-Za-z_$][\w$]*\([^()\n]*\))*(?=$|[,;)\]\s])/u.test(
      token.slice(access[0].length),
    )
  )
    return false
  const bare = trimTrailing(value, ',')
  return !(isCodeReferenceValue(bare) || isVariableNameValue(bare))
}
