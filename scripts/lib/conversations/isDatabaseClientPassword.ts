import { isCredentialValue } from './isCredentialValue'

/** Whether the value of a client's `-p` is a password and not a published port. */
export const isDatabaseClientPassword = (value: string, quoted: boolean) =>
  !/^(?:\d{1,3}(?:\.\d{1,3}){3}:)?\d{1,5}(?::\d{1,5})?$/u.test(value) &&
  isCredentialValue(value, { password: true, quoted, delimited: true })
