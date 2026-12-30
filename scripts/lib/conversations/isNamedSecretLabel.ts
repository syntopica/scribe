import { CREDENTIAL_LABEL_SUFFIXES } from './constants/CREDENTIAL_LABEL_SUFFIXES'
import { isInlineSecretLabel } from './isInlineSecretLabel'
import { isPasswordVariableName } from './isPasswordVariableName'
import { isSecretTableLabel } from './isSecretTableLabel'
import { splitNameWords } from './splitNameWords'

/**
 * Whether a key name or a prose label ends by naming a credential.
 *
 * `token_count` and `clave_primaria` name something else: in an identifier the
 * credential word has to come last. "export db_password" ends in an identifier;
 * "Contraseña MySQL" is prose, judged whole.
 */
export const isNamedSecretLabel = (label: string) => {
  const tokens = label.split(/\s+/u).filter(Boolean)
  const name = tokens.at(-1) ?? ''
  if (isPasswordVariableName(name)) return true
  if (tokens.length > 1 && !/[_-]|^[a-z]+[A-Z]/u.test(name))
    return isInlineSecretLabel(label)
  const words = splitNameWords(name).slice(-5)
  const last = words.at(-1)
  if (last === undefined) return false
  // `AUTH_SALT` signs sessions; `WP_CACHE_KEY_SALT` only prefixes cache entries.
  if (/^salt$/iu.test(last))
    return words.length > 1 && !words.some((word) => /^cache$/iu.test(word))
  if (/^keys?$/iu.test(last)) return isInlineSecretLabel(words.join(' '))
  const ending = words.slice(-2).join(' ').toLowerCase()
  return (
    isSecretTableLabel(last) ||
    CREDENTIAL_LABEL_SUFFIXES.some((suffix) => suffix === ending)
  )
}
