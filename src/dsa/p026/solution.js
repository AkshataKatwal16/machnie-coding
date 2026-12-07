/**
 * @param {number[]} nums
 * @param {number} k - window size, 1 <= k <= nums.length
 * @return {number}
 */
function maxSumSubarrayK(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];

  // Seed with the first window, not 0, so negative arrays work.
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k]; // add entering, drop leaving
    if (sum > best) best = sum;
  }
  return best;
}
