/**
 * @param {number[]} nums
 * @return {number} leftmost equilibrium index, or -1
 */
function equilibriumIndex(nums) {
  let total = 0;
  for (const x of nums) total += x;

  let leftSum = 0;
  for (let i = 0; i < nums.length; i++) {
    // Everything that is not on the left and not nums[i] is on the right.
    const rightSum = total - leftSum - nums[i];
    if (leftSum === rightSum) return i;
    leftSum += nums[i];
  }
  return -1;
}
