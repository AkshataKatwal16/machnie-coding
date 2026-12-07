/**
 * @param {number[]} nums
 * @return {number[]} the same array, sorted ascending
 */
function bubbleSort(nums) {
  const n = nums.length;
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    // The last "pass" elements are already in their final place.
    for (let i = 0; i < n - 1 - pass; i++) {
      if (nums[i] > nums[i + 1]) {
        const tmp = nums[i];
        nums[i] = nums[i + 1];
        nums[i + 1] = tmp;
        swapped = true;
      }
    }
    // A pass with no swaps means the array is sorted – stop early.
    if (!swapped) break;
  }
  return nums;
}
