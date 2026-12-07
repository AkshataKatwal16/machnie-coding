/**
 * @param {number[]} nums binary array
 * @return {number} length of the longest balanced subarray
 */
function findMaxLength(nums) {
  const firstIndex = new Map([[0, -1]]); // running sum -> earliest index (empty prefix at -1)
  let sum = 0;
  let best = 0;

  for (let j = 0; j < nums.length; j++) {
    sum += nums[j] === 1 ? 1 : -1; // treat 0 as -1
    if (firstIndex.has(sum)) {
      // Same running sum as before -> the part in between has equal 0s and 1s.
      best = Math.max(best, j - firstIndex.get(sum));
    } else {
      firstIndex.set(sum, j); // keep only the first occurrence
    }
  }
  return best;
}
