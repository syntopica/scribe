import { isCredentialValue } from './isCredentialValue'

/** Whether the value glued to a client's `-p` is a password and not a port. */
export const isDatabaseClientPassword = (value: string, quoted: boolean) =>
  !/^[\d.:]+$/u.test(value) &&
  isCredentialValue(value, { password: true, quoted, delimited: true })
