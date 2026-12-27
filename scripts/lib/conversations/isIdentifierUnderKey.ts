import { isCredentialValue } from './isCredentialValue'
import { isUuidValue } from './isUuidValue'

/**
 * Whether a value after the bare label `key` has the shape of an identifier: an
 * issue key, a one-letter prefix and a UUID, a package version, or a record
 * joined by `|` that opens with a date.
 *
 * One in six fragments a redaction changed held nothing else (2026-12-27). A
 * bare UUID is not one, since some services issue UUIDs as API keys, and a
 * qualified label such as "Merchant key" promises a credential. A package or a
 * record counts only when no word in it would be redacted on its own.
 */
export const isIdentifierUnderKey = (label: string, value: string) =>
  /^keys?$/iu.test(label) &&
  (/^[A-Z][A-Z\d]{1,9}-\d{1,7}$/u.test(value) ||
    (/^[a-z]-.{36}$/u.test(value) && isUuidValue(value)) ||
    (/^[@\w./-]+@v?\d+\.\d+\.\d+$|^\d{4}-\d{2}-\d{2}\|/u.test(value) &&
      !value.split(/[|\s@]/u).some((word) =>
        isCredentialValue(word, {
          quoted: true,
          password: false,
          delimited: true,
        }),
      )))
