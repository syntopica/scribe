import { isNonSecretValue } from './isNonSecretValue'
import { isPathShapedValue } from './isPathShapedValue'

/**
 * Whether a value under a credential label has the shape of something every
 * conversation repeats: a date, a path or URL, a command flag, a version, a
 * Spanish tax id, a constant's name, a template or a product name.
 *
 * It is still redacted where it stands; it is only not searched for elsewhere.
 */
export const isOrdinaryValueShape = (value: string) =>
  isNonSecretValue(value, { quoted: true, password: true }) ||
  isPathShapedValue(value) ||
  [
    /^\d{4}-\d{2}-\d{2}/u,
    /^--/u,
    /:\/\//u,
    /@v?\d+\.\d|^v?\d+\.\d+/u,
    /^(?:[A-Z]{1,3}\d{7,8}[A-Z]?|\d{8}[A-Z])$/u,
    /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+(?:=\d{1,3})?$/u,
    /\$\{|\(\)/u,
  ].some((shape) => shape.test(value))
