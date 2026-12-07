/**
 * @param {string} s
 * @return {Object<string, number>} character → count
 */
function charFrequency(s) {
  const freq = {};
  for (const ch of s) {
    // A missing key counts as 0.
    freq[ch] = (freq[ch] || 0) + 1;
  }
  return freq;
}
