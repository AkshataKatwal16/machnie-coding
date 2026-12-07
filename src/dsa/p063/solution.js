/**
 * @param {string} s
 * @return {string} the longest palindromic substring (leftmost on ties)
 */
function longestPalindrome(s) {
  let bestStart = 0;
  let bestLen = 0;

  // Expand from (left, right) while the ends match; return the palindrome length.
  const expand = (left, right) => {
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    return right - left - 1;
  };

  for (let i = 0; i < s.length; i++) {
    const odd = expand(i, i);      // center on a character
    const even = expand(i, i + 1); // center between two characters
    const len = Math.max(odd, even);
    // Strictly longer only → ties keep the leftmost palindrome.
    if (len > bestLen) {
      bestLen = len;
      bestStart = i - Math.floor((len - 1) / 2);
    }
  }
  return s.slice(bestStart, bestStart + bestLen);
}
