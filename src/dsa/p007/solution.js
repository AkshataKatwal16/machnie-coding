/**
 * @param {number[]} nums n distinct numbers from 0..n
 * @return {number} the missing number
 */
function missingNumber(nums) {
  const n = nums.length;
  // Sum of 0..n if nothing were missing.
  let missing = (n * (n + 1)) / 2;

  for (const x of nums) missing -= x;
  return missing;
}
