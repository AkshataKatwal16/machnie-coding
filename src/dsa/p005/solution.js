/**
 * @param {number[]} nums
 * @return {void} modify nums in place
 */
function moveZeroes(nums) {
  let write = 0; // next position for a non-zero value

  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      // Swap the non-zero forward; a zero (if any) moves back to `read`.
      const tmp = nums[write];
      nums[write] = nums[read];
      nums[read] = tmp;
      write++;
    }
  }
}
