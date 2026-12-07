/**
 * @param {number[]} nums sorted ascending, distinct
 * @param {number} target
 * @return {number} index of target, or the index where it would be inserted
 */
function searchInsert(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  // Everything before lo is < target, everything from lo on is > target.
  return lo;
}
