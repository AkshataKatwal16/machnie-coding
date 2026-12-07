/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]} [i, j] with i < j
 */
function twoSum(nums, target) {
  const seen = new Map(); // value -> index

  for (let j = 0; j < nums.length; j++) {
    const need = target - nums[j];
    // Check before inserting so an element is never paired with itself.
    if (seen.has(need)) return [seen.get(need), j];
    seen.set(nums[j], j);
  }
  return [];
}
