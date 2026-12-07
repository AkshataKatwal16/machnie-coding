/**
 * @param {number} target
 * @param {number[]} nums - positive integers
 * @return {number} minimal length, or 0 if impossible
 */
function minSubArrayLen(target, nums) {
  let left = 0;
  let sum = 0;
  let best = Infinity;

  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    // Shrink while the window still meets the target.
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}
