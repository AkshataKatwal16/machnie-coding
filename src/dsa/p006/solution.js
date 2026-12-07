/**
 * @param {number[]} nums sorted in non-decreasing order
 * @return {number[]} nums.slice(0, k) after compacting the k unique values in place
 */
function removeDuplicates(nums) {
  if (nums.length === 0) return [];

  let k = 1; // nums[0..k-1] holds the unique values found so far
  for (let i = 1; i < nums.length; i++) {
    // Sorted input: a new value differs from the last unique one written.
    if (nums[i] !== nums[k - 1]) {
      nums[k] = nums[i];
      k++;
    }
  }
  return nums.slice(0, k);
}
