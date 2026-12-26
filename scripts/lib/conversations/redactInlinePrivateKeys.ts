import { PRIVATE_KEY_BEGIN_PATTERN } from './constants/PRIVATE_KEY_BEGIN_PATTERN'
import { PRIVATE_KEY_END_PATTERN } from './constants/PRIVATE_KEY_END_PATTERN'
import { PRIVATE_KEY_MARKER } from './constants/PRIVATE_KEY_MARKER'
import { isPrivateKeyMaterial } from './isPrivateKeyMaterial'
import { leadingKeyMaterialLength } from './leadingKeyMaterialLength'
import { redactKeyMaterialRuns } from './redactKeyMaterialRuns'
import { searchFrom } from './searchFrom'
import type { RedactedText } from './types/RedactedText'

/**
 * Replace each private key written inline, with `\n` escapes or on one line.
 *
 * A BEGIN marker pairs with the next END marker. When only key material lies
 * between (`isPrivateKeyMaterial`) the whole key goes; otherwise, and when no
 * END follows, the key runs after the marker go (`redactKeyMaterialRuns`) and
 * the prose stays, failing closed on a truncated key without taking the text
 * a lazy `BEGIN.*?END` took on 2026-11-06.
 */
export const redactInlinePrivateKeys = (input: string): RedactedText => {
  const beginPattern = new RegExp(PRIVATE_KEY_BEGIN_PATTERN, 'gu')
  const endPattern = new RegExp(PRIVATE_KEY_END_PATTERN, 'gu')
  const pieces: string[] = []
  let redactions = 0
  let done = 0
  // Kept between markers: searching it again for each BEGIN was quadratic.
  let end = searchFrom(endPattern, input, 0)
  for (;;) {
    const begin = searchFrom(beginPattern, input, done)
    if (begin === null) break
    const bodyStart = begin.index + begin[0].length
    if (end !== null && end.index < bodyStart)
      end = searchFrom(endPattern, input, bodyStart)
    if (
      end !== null &&
      isPrivateKeyMaterial(input.slice(bodyStart, end.index))
    ) {
      pieces.push(input.slice(done, begin.index), PRIVATE_KEY_MARKER)
      redactions++
      done = end.index + end[0].length
      continue
    }
    const stop =
      end?.index ?? bodyStart + leadingKeyMaterialLength(input.slice(bodyStart))
    const runs = redactKeyMaterialRuns(input.slice(bodyStart, stop))
    pieces.push(input.slice(done, bodyStart), runs.text)
    redactions += runs.redactions
    done = stop
  }
  return { text: pieces.join('') + input.slice(done), redactions }
}
