/**
 * @param {number[]} nums sorted in non-decreasing order
 * @param {number} target
 * @return {number[]} [first, last] index of target, or [-1, -1]
 */
function searchRange(nums, target) {
  // findFirst = true → leftmost occurrence, false → rightmost occurrence.
  const bound = (findFirst) => {
    let lo = 0;
    let hi = nums.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      if (nums[mid] === target) {
        found = mid;
        // Keep looking towards the boundary we want.
        if (findFirst) hi = mid - 1;
        else lo = mid + 1;
      } else if (nums[mid] < target) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return found;
  };

  const first = bound(true);
  if (first === -1) return [-1, -1];
  return [first, bound(false)];
}
