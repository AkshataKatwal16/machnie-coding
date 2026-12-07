/**
 * @param {string} s - uppercase letters
 * @param {number} k - max replacements
 * @return {number}
 */
function characterReplacement(s, k) {
  const count = new Array(26).fill(0);
  let left = 0;
  let maxCount = 0; // highest count of one letter in any window so far

  for (let right = 0; right < s.length; right++) {
    const idx = s.charCodeAt(right) - 65;
    count[idx]++;
    maxCount = Math.max(maxCount, count[idx]);

    // Too many letters to replace: slide the window instead of growing it.
    if (right - left + 1 - maxCount > k) {
      count[s.charCodeAt(left) - 65]--;
      left++;
    }
  }
  return s.length - left; // final window size = best length
}
