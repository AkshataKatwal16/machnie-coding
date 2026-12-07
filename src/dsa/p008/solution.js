/**
 * @param {number[]} nums
 * @return {number[]} each value that appears more than once (any order)
 */
function findDuplicates(nums) {
  const count = new Map();
  const result = [];

  for (const x of nums) {
    const c = (count.get(x) || 0) + 1;
    count.set(x, c);
    // Report a value the moment it becomes a duplicate – exactly once.
    if (c === 2) result.push(x);
  }
  return result;
}
