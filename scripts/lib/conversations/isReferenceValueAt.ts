import { REFERENCE_VALUE_PATTERN } from './constants/REFERENCE_VALUE_PATTERN'
import { matchEndAt } from './matchEndAt'

/** Whether the value at `start` points at a secret instead of being one. */
export const isReferenceValueAt = (text: string, start: number) =>
  matchEndAt(REFERENCE_VALUE_PATTERN, text, start) !== undefined
