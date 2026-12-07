/**
 * @param {number[]} nums rotated ascending array of distinct values
 * @return {number} the minimum element
 */
function findMin(nums) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] > nums[hi]) {
      lo = mid + 1; // the drop is to the right of mid
    } else {
      hi = mid;     // [mid..hi] is sorted, minimum is at mid or left of it
    }
  }
  return nums[lo];
}
