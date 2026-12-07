/**
 * @param {number[]} nums
 * @param {number} k window size
 * @return {number[]} maximum of each window
 */
function maxSlidingWindow(nums, k) {
  const result = [];
  const deque = []; // indices; values strictly decreasing from head to tail
  let head = 0; // front of the deque (avoids O(n) shift())

  for (let i = 0; i < nums.length; i++) {
    // Smaller (or equal) values behind nums[i] can never be a max again.
    while (deque.length > head && nums[deque[deque.length - 1]] <= nums[i]) deque.pop();
    deque.push(i);

    // Drop the front if it has slid out of the window.
    if (deque[head] <= i - k) head++;

    if (i >= k - 1) result.push(nums[deque[head]]);
  }
  return result;
}
