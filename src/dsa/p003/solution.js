/**
 * @param {number[]} nums
 * @return {number} second smallest distinct value, or -1
 */
function secondSmallest(nums) {
  let first = Infinity;
  let second = Infinity;

  for (const x of nums) {
    if (x < first) {
      // New minimum: the old minimum is now the runner-up.
      second = first;
      first = x;
    } else if (x > first && x < second) {
      // Strictly above the min but smaller than the current runner-up.
      second = x;
    }
  }
  return second === Infinity ? -1 : second;
}
