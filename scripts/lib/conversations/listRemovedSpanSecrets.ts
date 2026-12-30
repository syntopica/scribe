import { URL_USER_PATTERN } from './constants/URL_USER_PATTERN'
import { isOpaqueTokenValue } from './isOpaqueTokenValue'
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
  const user =
    kind === 'credentials' ? (URL_USER_PATTERN.exec(text)?.[0] ?? '') : ''
  // The password may hold any character, `:` and `/` too; the user name is a
  // secret only when it is a token, as in `https://TOKEN:x-oauth-basic@host`.
  const password = text.slice(user.length)
  const token = user.slice(0, -1)
  // What stands before a URL or a `user:password` pair labels something else.
  const label = kind === 'credentials' ? '' : before
  return [
    ...(isOpaqueTokenValue(token) ? [token] : []),
    ...(isRecurringSecretValue(password, label) ? [password] : []),
  ]
}
