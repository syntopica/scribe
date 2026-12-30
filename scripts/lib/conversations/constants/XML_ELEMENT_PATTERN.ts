/** An element without attributes whose whole content is one line of text. */
export const XML_ELEMENT_PATTERN =
  /<(?:[\w-]{1,64}:)?(?<name>[\p{L}_][\w.-]{0,64})>(?<value>[^<>\n]{1,4096})(?=<\/)/gu
