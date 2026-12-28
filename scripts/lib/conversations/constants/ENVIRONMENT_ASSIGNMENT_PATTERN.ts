import { JUDGED_VALUE_MAX_LENGTH } from './JUDGED_VALUE_MAX_LENGTH'
import { UNQUOTED_VALUE_CHARACTER } from './UNQUOTED_VALUE_CHARACTER'

/**
 * An upper-case variable assigned an unquoted or quoted value: `export
 * NAME_KEY=value`. The value ends at a backslash that opens an escape, which in
 * captured text is usually an escaped newline, and cannot start like a path, a
 * shell expansion or a placeholder (`/`, `~`, `.`, `$`, `<`, `{`, `(`): the
 * archive held `SECRETS=/Users/...` and `KEY=$(date ...` matches on 2026-11-06.
 */
export const ENVIRONMENT_ASSIGNMENT_PATTERN = new RegExp(
  String.raw`(?<![\p{L}\p{N}_])(?<name>[A-Z][A-Z0-9_]*) ?= ?(?<quote>\\*["'${'`'}])?` +
    String.raw`(?<value>(?!\[REDACTED:)(?![$/~.<{(])${UNQUOTED_VALUE_CHARACTER}{8,${String(JUDGED_VALUE_MAX_LENGTH)}}|)`,
  'gu',
)
