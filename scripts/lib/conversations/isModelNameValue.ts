import { MODEL_FAMILIES } from './constants/MODEL_FAMILIES'

/**
 * Whether a value is a language model's name: a known family, then words and
 * versions, at least one of them a version. A family with anything else after
 * it, such as a word that runs into digits, may be a password.
 */
export const isModelNameValue = (value: string) => {
  const [family = '', ...parts] = value.toLowerCase().split('-')
  const versions = parts.filter((part) =>
    /^v?\d{1,8}(?:\.\d+)*[a-z]{0,2}$/u.test(part),
  )
  const words = parts.filter((part) => /^[a-z]{1,12}$/u.test(part))
  return (
    MODEL_FAMILIES.includes(family) &&
    versions.length > 0 &&
    versions.length + words.length === parts.length
  )
}
