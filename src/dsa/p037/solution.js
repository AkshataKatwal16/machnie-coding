/**
 * @param {number[]} nums
 * @return {Object<string, number>} value -> count
 */
function countFrequency(nums) {
  const freq = {};
  for (const x of nums) {
    // Missing key -> undefined -> treat as 0.
    freq[x] = (freq[x] || 0) + 1;
  }
  return freq;
}
