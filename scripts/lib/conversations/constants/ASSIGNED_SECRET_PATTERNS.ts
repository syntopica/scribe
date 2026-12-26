import { ASSIGNED_SECRET_KEYS } from './ASSIGNED_SECRET_KEYS'
import { JUDGED_VALUE_MAX_LENGTH } from './JUDGED_VALUE_MAX_LENGTH'

/** One pattern per assigned key: the key and its separator, then the value. */
export const ASSIGNED_SECRET_PATTERNS = ASSIGNED_SECRET_KEYS.map((key) => ({
  key,
  pattern: new RegExp(
    String.raw`(?<prefix>(?<![\p{L}\p{N}_])${key}(?![\p{L}\p{N}_])\s*[=:]\s*)["']?` +
      String.raw`(?<value>(?!\[REDACTED:)[^\s,"'}\uFFFF]{8,${String(JUDGED_VALUE_MAX_LENGTH)}})`,
    'giu',
  ),
}))
