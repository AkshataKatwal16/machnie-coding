/**
 * @param {number[]} nums n + 1 values in 1..n, one value repeated
 * @return {number} the repeated value
 */
function findDuplicate(nums) {
  // Index i "points to" nums[i]; the duplicate is where the cycle begins.
  let slow = nums[0];
  let fast = nums[0];

  // Phase 1: find a meeting point inside the cycle.
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);

  // Phase 2: from the start and the meeting point, step together to the entrance.
  slow = nums[0];
  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[fast];
  }
  return slow;
}
