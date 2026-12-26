import { CREDENTIAL_LABEL_PREFIXES } from './CREDENTIAL_LABEL_PREFIXES'
import { SPANISH_TOKEN_LINKS } from './SPANISH_TOKEN_LINKS'

/** The noun that opens a Spanish credential label: `Contraseña`, `token de`. */
export const SPANISH_CREDENTIAL_NOUN_PATTERN = new RegExp(
  String.raw`(?<!\S)(?:${CREDENTIAL_LABEL_PREFIXES.join('|')}|token(?= (?:${SPANISH_TOKEN_LINKS.join('|')})(?![\p{L}\p{N}_])))(?!\S)`,
  'iu',
)
