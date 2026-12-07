/**
 * @param {number[]} nums - sorted in non-decreasing order
 * @return {number[]} nums.slice(0, k) after in-place compaction
 */
function removeDuplicatesTwice(nums) {
  let k = 0; // write pointer: nums[0..k-1] is the kept prefix

  for (let i = 0; i < nums.length; i++) {
    // Keep the first two elements, then only values different from the one two slots back.
    if (k < 2 || nums[i] !== nums[k - 2]) {
      nums[k] = nums[i];
      k++;
    }
  }
  return nums.slice(0, k);
}
