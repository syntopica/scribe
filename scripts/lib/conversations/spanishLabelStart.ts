import { SPANISH_CREDENTIAL_NOUN_PATTERN } from './constants/SPANISH_CREDENTIAL_NOUN_PATTERN'

/**
 * `label` from its first Spanish credential noun, or whole without one.
 *
 * After another credential the words before the separator may be
 * `V Contraseña`: `V` ends what came before and is not part of the name.
 */
export const spanishLabelStart = (label: string) => {
  const start = label.search(SPANISH_CREDENTIAL_NOUN_PATTERN)
  return start === -1 ? label : label.slice(start)
}
