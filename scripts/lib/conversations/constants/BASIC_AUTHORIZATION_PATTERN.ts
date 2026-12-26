import { AUTHORIZATION_WORD_SOURCE } from './AUTHORIZATION_WORD_SOURCE'

/**
 * An `Authorization: Basic` header, plain or as a quoted JSON key, in any case.
 *
 * An all-lowercase word after `Basic` is prose: base64 of `user:password` never
 * is. Base64 holds `/`, but one before a flag, `curl` or a header joins what
 * follows. The bound is read ahead so the value itself is read in chunks.
 */
export const BASIC_AUTHORIZATION_PATTERN = new RegExp(
  String.raw`(?<header>${AUTHORIZATION_WORD_SOURCE}(?:\\*["'])?[ \t]*[:=][ \t]*(?:\\*["'][ \t]*)?[Bb][Aa][Ss][Ii][Cc][ \t]+)` +
    String.raw`(?=[a-z]*[A-Z0-9+/=_-])` +
    String.raw`(?=(?:[A-Za-z0-9+=_-]|/(?!curl[ \t]|--[a-z]|${AUTHORIZATION_WORD_SOURCE}:)){8})` +
    String.raw`(?:[A-Za-z0-9+=_-]+|/(?!curl[ \t]|--[a-z]|${AUTHORIZATION_WORD_SOURCE}:))+`,
  'gu',
)
