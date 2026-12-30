import { NAME_VALUE_LABEL_PATTERN } from './constants/NAME_VALUE_LABEL_PATTERN'

/**
 * Whether a value after a token, key or salt label is only a name: a source
 * file, or words that end in their version.
 *
 * A table whose first column names variables took a script's name as the
 * secret of its row, and that name stood in 106 conversations.
 */
export const isNameValueShape = (value: string, before: string) =>
  NAME_VALUE_LABEL_PATTERN.test(before) &&
  [
    /^[\w-]+\.(?:css|go|html|js|json|md|mjs|php|py|sh|sql|ts|tsx|ya?ml)$/u,
    /^[a-z]+(?:-[a-z]+)+-v\d{1,2}$/u,
  ].some((shape) => shape.test(value))
