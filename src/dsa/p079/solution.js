/**
 * @param {number[]} nums
 * @return {number[]} the same array, sorted ascending
 */
function insertionSort(nums) {
  for (let i = 1; i < nums.length; i++) {
    const key = nums[i];
    let j = i - 1;
    // Shift larger elements of the sorted prefix one step to the right.
    while (j >= 0 && nums[j] > key) {
      nums[j + 1] = nums[j];
      j--;
    }
    // Drop key into the gap.
    nums[j + 1] = key;
  }
  return nums;
}
