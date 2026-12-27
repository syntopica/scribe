/**
 * Whether a value is the password manager's own name, which has the letters
 * and the digit of a password and follows the word: "passwords in 1Password"
 * stood in 26,617 conversations.
 */
export const isProductNameValue = (value: string) =>
  /^1Password(?:\.com)?$/u.test(value)
