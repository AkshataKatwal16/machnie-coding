/**
 * @param {number[]} nums
 * @return {number} smallest missing positive integer
 */
function firstMissingPositive(nums) {
  const n = nums.length;

  // Cyclic sort: put every value v in 1..n at index v - 1.
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const home = nums[i] - 1;
      const tmp = nums[home];
      nums[home] = nums[i];
      nums[i] = tmp;
    }
  }

  // The first slot not holding its own value reveals the answer.
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) return i + 1;
  }
  return n + 1;
}
