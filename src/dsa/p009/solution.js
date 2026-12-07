/**
 * @param {number[]} nums
 * @param {number} k
 * @return {void} rotate nums to the right in place
 */
function rotate(nums, k) {
  const n = nums.length;
  if (n === 0) return;
  k = k % n; // rotating by n is a no-op

  // [1,2,3,4,5,6,7], k=3 -> [7,6,5,4,3,2,1] -> [5,6,7 | 4,3,2,1] -> [5,6,7,1,2,3,4]
  reverse(nums, 0, n - 1);
  reverse(nums, 0, k - 1);
  reverse(nums, k, n - 1);
}

/** Reverses nums[left..right] in place. */
function reverse(nums, left, right) {
  while (left < right) {
    const tmp = nums[left];
    nums[left] = nums[right];
    nums[right] = tmp;
    left++;
    right--;
  }
}
