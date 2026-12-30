/**
 * The most characters both lines can show from one pair of places on, or -1
 * when they cannot line up. `skip` and `skipOther` are the scores one place
 * further on either line, `rest` one further on both.
 */
export const scoreRedactedPair = (
  piece: string,
  other: string,
  skip: number,
  skipOther: number,
  rest: number,
): number => {
  // A character is at most two units long; only a marker is longer.
  if (piece.length > 2 || other.length > 2) return Math.max(skip, skipOther)
  return piece === other && rest >= 0 ? rest + 1 : -1
}
