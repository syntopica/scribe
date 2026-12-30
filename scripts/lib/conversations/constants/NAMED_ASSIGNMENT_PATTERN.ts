import { PHP_DEFINE_COMMA_SOURCE } from './PHP_DEFINE_COMMA_SOURCE'

/**
 * A key name or a label of up to five words, plain, quoted, bold or a quoted
 * subscript (`config['password']`), its separator and the quote that opens its value.
 * shortcut: a word longer than 4,096 characters is no name; unbounded, a word
 * of 20 MB overflowed the regex stack.
 */
export const NAMED_ASSIGNMENT_PATTERN = new RegExp(
  [
    String.raw`(?<![\p{L}\p{N}_-])`,
    String.raw`(?<label>[\p{L}_][\p{L}\p{N}_-]{0,4096}(?: [\p{L}_][\p{L}\p{N}_-]{0,4096}){0,4})`,
    String.raw`(?:\*\*|\\*["'${'`'}]\]?)?[ \t]*`,
    String.raw`(?<separator>:=|=>|==|=|:(?!:)|${PHP_DEFINE_COMMA_SOURCE})(?:\*\*(?!\*))?[ \t]*`,
    String.raw`(?<quote>\\*["'${'`'}])?`,
  ].join(''),
  'gu',
)
