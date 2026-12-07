/**
 * @param {number[]} nums
 * @return {number[]} next strictly greater element to the right, or -1
 */
function nextGreaterElements(nums) {
  const result = new Array(nums.length).fill(-1);
  const stack = []; // indices waiting for an answer; values non-increasing

  for (let i = 0; i < nums.length; i++) {
    // nums[i] answers every waiting index with a smaller value.
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      result[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return result;
}
