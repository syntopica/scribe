import { REDACTION_SENTINEL_VALUE } from './REDACTION_SENTINEL_VALUE'

/** An invented value with the characters WordPress draws its keys and salts from. */
export const WORDPRESS_PHRASE_VALUE = `)${REDACTION_SENTINEL_VALUE} ,;{[<(]}>|&$!@#%^*~+=:.?/-_`
