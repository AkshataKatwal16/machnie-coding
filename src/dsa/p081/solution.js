/**
 * @param {number[]} nums
 * @return {number[]} the same array, sorted ascending
 */
function quickSort(nums) {
  sortRange(nums, 0, nums.length - 1);
  return nums;
}

/**
 * @param {number[]} nums
 * @param {number} lo
 * @param {number} hi
 */
function sortRange(nums, lo, hi) {
  if (lo >= hi) return;
  const p = partition(nums, lo, hi);
  sortRange(nums, lo, p - 1);
  sortRange(nums, p + 1, hi);
}

/**
 * Lomuto partition with a middle pivot (avoids O(n^2) on sorted input).
 * @param {number[]} nums
 * @param {number} lo
 * @param {number} hi
 * @return {number} final index of the pivot
 */
function partition(nums, lo, hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  swap(nums, mid, hi); // move pivot to the end
  const pivot = nums[hi];
  let store = lo; // nums[lo..store-1] < pivot
  for (let i = lo; i < hi; i++) {
    if (nums[i] < pivot) swap(nums, i, store++);
  }
  swap(nums, store, hi); // pivot into its final place
  return store;
}

/**
 * @param {number[]} a
 * @param {number} i
 * @param {number} j
 */
function swap(a, i, j) {
  const tmp = a[i];
  a[i] = a[j];
  a[j] = tmp;
}
