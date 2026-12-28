import { isPasswordLabel } from './isPasswordLabel'

/**
 * Whether an upper-case variable holds a password, which needs no digits:
 * `DB_PASSWORD`, and two shapes a label does not have, `PGPASSWORD` and
 * `MYSQL_PWD`. `PWD` and `OLDPWD` are folders.
 */
export const isPasswordVariableName = (name: string) =>
  isPasswordLabel(name) || /(?:PASSWORD|PASSWD|_PWD)$/u.test(name)
