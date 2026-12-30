/**
 * Whether a value has the shape of an AEAT reference: the liquidation or debt
 * key of one letter and sixteen digits, or the file number that opens with the
 * year. Labelled `clave`, it reads as a key, and it recurs in every session
 * about the tax position: one file number stood in 234 conversations.
 */
export const isTaxReferenceValue = (value: string) =>
  /^(?:[A-Z]\d{16}|\d{4}[A-Z]{3}\d{3}[A-Z]\d{9}[A-Z])$/u.test(value)
