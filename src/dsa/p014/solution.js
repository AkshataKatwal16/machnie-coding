/**
 * @param {number[]} nums
 * @return {number} length of the longest consecutive run
 */
function longestConsecutive(nums) {
  if (nums.length === 0) return 0;

  // Sorting puts consecutive values next to each other.
  const sorted = nums.slice().sort((a, b) => a - b);

  let best = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1]) continue; // duplicate: neither extends nor breaks the run
    if (sorted[i] === sorted[i - 1] + 1) {
      current++;
    } else {
      current = 1; // gap: start a new run
    }
    if (current > best) best = current;
  }
  return best;
}
