/**
 * @param {number[]} nums
 * @return {number} length of the longest consecutive run
 */
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;

  for (const x of set) {
    // Only start counting at the beginning of a run.
    if (set.has(x - 1)) continue;

    let len = 1;
    while (set.has(x + len)) len++;
    if (len > best) best = len;
  }
  return best;
}
