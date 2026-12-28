import { CREDENTIAL_LABEL_PREFIXES } from './constants/CREDENTIAL_LABEL_PREFIXES'
import { isPasswordVariableName } from './isPasswordVariableName'
import { splitNameWords } from './splitNameWords'

/**
 * Whether a label names a password, which needs no digits, rather than a key or
 * a token: it ends in a password word, as `MYSQL_PWD` also does, or opens with a
 * Spanish one.
 */
export const isPasswordLabel = (label: string) => {
  const words = splitNameWords(label).map((word) => word.toLowerCase())
  const [first = ''] = words
  const last = words.at(-1) ?? ''
  return (
    ['password', 'passwd', 'passphrase'].includes(last) ||
    CREDENTIAL_LABEL_PREFIXES.includes(last) ||
    CREDENTIAL_LABEL_PREFIXES.includes(first) ||
    isPasswordVariableName(label.split(/\s+/u).at(-1) ?? '')
  )
}
