/** How many of the ascending `sorted` numbers are lower than `limit`. */
export const countBelow = (sorted: readonly number[], limit: number) => {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if ((sorted[middle] ?? limit) < limit) low = middle + 1
    else high = middle
  }
  return low
}
