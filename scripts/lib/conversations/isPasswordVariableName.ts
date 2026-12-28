/**
 * Whether an upper-case variable name ends in a password word that is not a
 * word of its own: `PGPASSWORD`, `MYSQL_PWD`. `PWD`, `OLDPWD` and `OLD_PWD` are
 * folders.
 */
export const isPasswordVariableName = (name: string) =>
  /^[A-Z][A-Z0-9_]*(?:PASSWORD|PASSWD|(?<!^OLD)_PWD)$/u.test(name)
