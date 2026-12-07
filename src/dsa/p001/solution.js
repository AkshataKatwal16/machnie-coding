/**
 * @param {number[]} nums
 * @return {number[]} [smallest, largest]
 */
function findMinMax(nums) {
  // Seed with the first element so all-negative arrays work.
  let min = nums[0];
  let max = nums[0];

  for (let i = 1; i < nums.length; i++) {
    if (nums[i] < min) min = nums[i];
    if (nums[i] > max) max = nums[i];
  }
  return [min, max];
}
