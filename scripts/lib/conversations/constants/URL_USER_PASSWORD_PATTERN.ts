/** `user:password` as it stands in a URL; the group is the password. */
export const URL_USER_PASSWORD_PATTERN =
  /^[^\s:@/?#"'<>`]*:(?<password>[^\s@/?#"'<>`]+)$/u
