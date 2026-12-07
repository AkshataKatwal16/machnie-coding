/**
 * @param {number[]} nums
 * @return {number[]} prefix sums
 */
function runningSum(nums) {
  const result = [];
  let total = 0;
  for (const x of nums) {
    total += x; // build on the previous prefix sum
    result.push(total);
  }
  return result;
}
