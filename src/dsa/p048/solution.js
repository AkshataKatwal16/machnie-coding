/**
 * @param {number[]} nums
 * @return {number} leftmost pivot index, or -1
 */
function pivotIndex(nums) {
  let total = 0;
  for (const x of nums) total += x;

  let leftSum = 0;
  for (let i = 0; i < nums.length; i++) {
    // Right side = everything except the left part and nums[i] itself.
    if (leftSum === total - leftSum - nums[i]) return i;
    leftSum += nums[i];
  }
  return -1;
}
