import { characterClassChangeRate } from './characterClassChangeRate'
import { isUuidValue } from './isUuidValue'

/**
 * Whether a value looks random enough to be a token whatever its label says.
 *
 * The bare label `key` also names Jira issues, task ids, package versions and
 * slugs, which every conversation repeats; none of them mixes its characters
 * like this. A UUID is an identifier unless a stronger label says otherwise.
 */
export const isOpaqueTokenValue = (value: string) =>
  value.length >= 16 &&
  /^[A-Za-z0-9+/=_.~:-]+$/u.test(value) &&
  (value.match(/\d/gu)?.length ?? 0) >= 3 &&
  characterClassChangeRate(value) >= 0.25 &&
  !/^\d{4}-\d{2}-\d{2}/u.test(value) &&
  !isUuidValue(value)
