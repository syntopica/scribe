/** The comma after the name in PHP's `define('NAME', 'value')`, and no other comma. */
export const PHP_DEFINE_COMMA_SOURCE = String.raw`(?<=(?:define|DEFINE)[ \t]*\([ \t]*\\*["'][\w-]+\\*["'][ \t]*),`
