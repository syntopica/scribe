import { URL_USER_PASSWORD_PATTERN } from './constants/URL_USER_PASSWORD_PATTERN'
import { isOpaqueTokenValue } from './isOpaqueTokenValue'
import { isOrdinaryValueShape } from './isOrdinaryValueShape'
import { isRecurringSecretValue } from './isRecurringSecretValue'
import { listKeyMaterialLines } from './listKeyMaterialLines'
import type { RemovedSpan } from './types/RemovedSpan'

/**
 * The values inside one removed span that are secrets wherever they appear:
 * the lines of a private key, the password of URL credentials, or the whole
 * labelled value.
 *
 * A span is never cut at `/`, `@` or `=`: the pieces of a path or a message id
 * -- a temporary folder's name, a worktree, a cache hash -- are not secrets,
 * and one of them stood in 29,440 conversations.
 */
export const listRemovedSpanSecrets = ({ kind, text, before }: RemovedSpan) => {
  if (kind === 'private-key') return listKeyMaterialLines(text)
  if (kind !== 'credentials')
    return isRecurringSecretValue(text, before) ? [text] : []
  const password = URL_USER_PASSWORD_PATTERN.exec(text)?.groups?.['password']
  if (password === undefined) return isOpaqueTokenValue(text) ? [text] : []
  return isOrdinaryValueShape(password) ? [] : [password]
}
