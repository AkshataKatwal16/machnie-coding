/**
 * @param {number[]} nums adjacent elements are never equal
 * @return {number} index of a peak element
 */
function findPeakElement(nums) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] < nums[mid + 1]) {
      lo = mid + 1; // rising slope → a peak lies to the right
    } else {
      hi = mid;     // falling slope → a peak is at mid or to the left
    }
  }
  return lo;
}
