/**
 * @param {number[]} nums
 * @return {number} maximum subarray sum
 */
function maxSubArray(nums) {
  // Seed with nums[0] so the subarray is never empty (all-negative case).
  let cur = nums[0]; // best sum of a subarray ending at i
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    // Extend the previous run, or start a new one at nums[i].
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
