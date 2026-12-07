/**
 * @param {number[]} nums
 * @param {number} k - window size, 1 <= k <= nums.length
 * @return {number[]} first negative per window (0 if none)
 */
function firstNegativeInWindow(nums, k) {
  const negatives = []; // indices of negative numbers, in order
  let head = 0; // front of the queue (avoids O(n) shift)
  const result = [];

  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < 0) negatives.push(i);
    // Forget negatives that slid out of the window.
    while (head < negatives.length && negatives[head] <= i - k) head++;

    if (i >= k - 1) {
      result.push(head < negatives.length ? nums[negatives[head]] : 0);
    }
  }
  return result;
}
