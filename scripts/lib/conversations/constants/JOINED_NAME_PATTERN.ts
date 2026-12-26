import { AUTHORIZATION_WORD_SOURCE } from './AUTHORIZATION_WORD_SOURCE'

/**
 * A credential name, flag, `curl` or header that ends a value it is joined to.
 * A `/` joins only the last three, since base64 holds it.
 */
export const JOINED_NAME_PATTERN = new RegExp(
  String.raw`(?:[;&|,/]${AUTHORIZATION_WORD_SOURCE}:|[;&|,](?<label>[A-Za-z_][\p{L}\p{N}_-]{0,64})(?<separator>[:=])?|[;&|,/](?:--(?<flag>[A-Za-z][\p{L}\p{N}_-]{0,64})|curl))$`,
  'u',
)
