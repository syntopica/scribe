import { JOINED_NAME_MAX_LENGTH } from './constants/JOINED_NAME_MAX_LENGTH'
import { JOINED_NAME_PATTERN } from './constants/JOINED_NAME_PATTERN'
import { isNamedSecretLabel } from './isNamedSecretLabel'

/**
 * `end` moved before a credential name joined to the value, whose own value is
 * still to be read: `V;api_key: W` or `V/--password W`. Hidden with `V`, the
 * name is lost and `W` stays.
 */
export const unswallowedValueEnd = (
  text: string,
  start: number,
  end: number,
) => {
  const after = /^[ \t]+(?<separator>[:=])?/u.exec(text.slice(end, end + 16))
  if (after === null) return end
  const from = Math.max(start, end - JOINED_NAME_MAX_LENGTH)
  const joined = JOINED_NAME_PATTERN.exec(text.slice(from, end))
  if (joined === null) return end
  const { label, flag, separator } = joined.groups ?? {}
  const name = label ?? flag
  if (name === undefined) return from + joined.index
  if (label !== undefined && separator === undefined) {
    const isCommand = label === 'curl'
    if (!isCommand && after.groups?.['separator'] === undefined) return end
    if (isCommand) return from + joined.index
  }
  return isNamedSecretLabel(name) ? from + joined.index : end
}
