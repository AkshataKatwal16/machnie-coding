/**
 * @param {number[]} nums
 * @return {number} second largest distinct value, or -1
 */
function secondLargest(nums) {
  let first = -Infinity;
  let second = -Infinity;

  for (const x of nums) {
    if (x > first) {
      // New maximum: the old maximum is now the runner-up.
      second = first;
      first = x;
    } else if (x < first && x > second) {
      // Strictly below the max but better than the current runner-up.
      second = x;
    }
  }
  return second === -Infinity ? -1 : second;
}
