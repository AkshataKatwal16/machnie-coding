/**
 * @param {number[]} nums
 * @return {number[]} the same array, reversed in place
 */
function reverseArray(nums) {
  let left = 0;
  let right = nums.length - 1;

  // Swap the outermost pair and walk inward until the pointers meet.
  while (left < right) {
    const tmp = nums[left];
    nums[left] = nums[right];
    nums[right] = tmp;
    left++;
    right--;
  }
  return nums;
}
