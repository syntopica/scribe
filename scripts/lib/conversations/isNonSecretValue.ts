import { isCodeExpressionValue } from './isCodeExpressionValue'
import { isCodeReferenceValue } from './isCodeReferenceValue'
import { isFilePathValue } from './isFilePathValue'
import { isProductNameValue } from './isProductNameValue'
import { isTaxReferenceValue } from './isTaxReferenceValue'
import { isVariableNameValue } from './isVariableNameValue'
import type { CredentialValueContext } from './types/CredentialValueContext'

/**
 * Whether a value found after a credential label or name is known not to be
 * one: code, a reference into code, a variable name, a tax reference or the
 * password manager's name.
 *
 * In quotes the code shapes do not count, since a password may hold any of
 * them; after a label that is not a password word, a variable name, a `[HOME]/`
 * path and a `~/` or `/` file path still do.
 */
export const isNonSecretValue = (
  value: string,
  { quoted, password }: CredentialValueContext,
) => {
  if (isTaxReferenceValue(value) || isProductNameValue(value)) return true
  if (!quoted)
    return (
      isCodeExpressionValue(value) ||
      isCodeReferenceValue(value) ||
      isVariableNameValue(value)
    )
  return (
    !password &&
    (isVariableNameValue(value) ||
      value.startsWith('[HOME]/') ||
      // The leading slash would read as an empty first segment.
      (/^~?\//u.test(value) && isFilePathValue(value.replace(/^\//u, ''))))
  )
}
