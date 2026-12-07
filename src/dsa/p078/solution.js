/**
 * @param {number[]} nums
 * @return {number[]} the same array, sorted ascending
 */
function selectionSort(nums) {
  const n = nums.length;
  for (let i = 0; i < n - 1; i++) {
    // Find the smallest element in the unsorted part nums[i..n-1].
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (nums[j] < nums[minIdx]) minIdx = j;
    }
    // Put it at the end of the sorted prefix.
    if (minIdx !== i) {
      const tmp = nums[i];
      nums[i] = nums[minIdx];
      nums[minIdx] = tmp;
    }
  }
  return nums;
}
