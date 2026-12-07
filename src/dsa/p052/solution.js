/**
 * @param {number[]} nums
 * @return {number} maximum product of a subarray
 */
function maxProduct(nums) {
  let hi = nums[0]; // largest product of a subarray ending here
  let lo = nums[0]; // smallest (most negative) product ending here
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    // A negative x flips which one becomes the largest, so consider all three options.
    const a = hi * x;
    const b = lo * x;
    hi = Math.max(x, a, b);
    lo = Math.min(x, a, b);
    best = Math.max(best, hi);
  }
  return best;
}
