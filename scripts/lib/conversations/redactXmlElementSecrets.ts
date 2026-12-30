import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { XML_ELEMENT_PATTERN } from './constants/XML_ELEMENT_PATTERN'
import { isCredentialValue } from './isCredentialValue'
import { isNamedSecretLabel } from './isNamedSecretLabel'
import { isPasswordLabel } from './isPasswordLabel'
import { isReferenceValueAt } from './isReferenceValueAt'
import { redactMatchedValues } from './redactMatchedValues'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace the content of `<password>...</password>` and other elements that
 * name a credential. A bare `<key>` holds a name in a property list.
 */
export const redactXmlElementSecrets = (input: string): RedactedText =>
  redactMatchedValues(input, XML_ELEMENT_PATTERN, (match, valueStart) => {
    const { name = '', value = '' } = match.groups ?? {}
    const password = isPasswordLabel(name)
    const isSecret =
      !/^keys?$/iu.test(name) &&
      isNamedSecretLabel(name) &&
      !QUOTED_REFERENCE_PATTERN.test(value) &&
      // A build property, such as `${env.DB_PASSWORD}`.
      !/^\$\{[^{}]*\}$/u.test(value) &&
      !isReferenceValueAt(value, 0) &&
      isCredentialValue(value, {
        password,
        quoted: false,
        delimited: password,
      })
    return isSecret ? valueStart : undefined
  })
