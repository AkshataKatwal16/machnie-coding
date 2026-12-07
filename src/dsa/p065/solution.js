/**
 * @param {string} s
 * @param {number} k
 * @return {number} length of the longest substring with at most k distinct characters
 */
function lengthOfLongestSubstringKDistinct(s, k) {
  if (k === 0) return 0;
  const count = new Map(); // char → occurrences inside the window
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    count.set(s[right], (count.get(s[right]) || 0) + 1);

    // Too many distinct characters → shrink from the left.
    while (count.size > k) {
      const c = s[left];
      count.set(c, count.get(c) - 1);
      if (count.get(c) === 0) count.delete(c);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
