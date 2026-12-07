/**
 * @param {number[]} nums circular array
 * @return {number} maximum circular subarray sum
 */
function maxSubarraySumCircular(nums) {
  let total = 0;
  let curMax = 0, maxSum = nums[0];
  let curMin = 0, minSum = nums[0];

  for (const x of nums) {
    total += x;
    // Kadane for the largest normal subarray...
    curMax = Math.max(x, curMax + x);
    maxSum = Math.max(maxSum, curMax);
    // ...and for the smallest one (the part a wrapping subarray leaves out).
    curMin = Math.min(x, curMin + x);
    minSum = Math.min(minSum, curMin);
  }

  // All negative: total - minSum would be the empty subarray.
  if (maxSum < 0) return maxSum;
  return Math.max(maxSum, total - minSum);
}
