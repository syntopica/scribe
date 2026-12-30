import { isRedactionOfText } from './isRedactionOfText'

/** 1 when `redacted` is `text` with only more hidden, 0 when it is not. */
export const scoreRedactionOfText = (redacted: string, text: string): number =>
  isRedactionOfText(redacted, text) ? 1 : 0
