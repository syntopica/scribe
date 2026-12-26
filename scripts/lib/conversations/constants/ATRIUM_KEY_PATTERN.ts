/**
 * The run that may hold an Atrium server key; `redactAtriumKeys` decides.
 *
 * No left boundary, because an encoding may end in a letter or digit (`%20`,
 * `=3D`), and the whole run goes.
 */
export const ATRIUM_KEY_PATTERN = /atrium_(?<body>[A-Za-z0-9_-]*)/gu
