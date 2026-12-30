/**
 * What may stand before the pipe that opens a table row: nothing, a quote mark,
 * the line number of a captured file read or the start of a JSON string.
 */
export const TABLE_ROW_PREFIX_PATTERN =
  /^[\s\uFFFF>"']*(?:\d+[\t→]\s?)?$|[:[,({]\s?\\*["']$/u
