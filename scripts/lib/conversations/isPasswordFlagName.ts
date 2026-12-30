import { isPasswordLabel } from './isPasswordLabel'

/**
 * Whether a flag or setting takes a password: a name with a password word, or
 * one such as `dbpass`, `user_pass` and `requirepass`. `--bypass` does not.
 */
export const isPasswordFlagName = (name: string) =>
  isPasswordLabel(name) ||
  /(?:^|[_-])(?:db|user|require|smtp|root|admin)[_-]?pass$/iu.test(name)
