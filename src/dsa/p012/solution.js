/**
 * @param {number[]} nums
 * @return {number[]} leaders in left-to-right order
 */
function findLeaders(nums) {
  const leaders = [];
  let maxRight = -Infinity; // largest value to the right of i

  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[i] > maxRight) {
      leaders.push(nums[i]);
      maxRight = nums[i];
    }
  }
  // Collected right-to-left; flip to left-to-right order.
  return leaders.reverse();
}
