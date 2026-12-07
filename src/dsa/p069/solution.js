/**
 * @param {number[]} nums sorted ascending, distinct
 * @param {number} target
 * @return {number} index of target, or -1
 */
function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; // target is in the right half
    else hi = mid - 1;                    // target is in the left half
  }
  return -1;
}
