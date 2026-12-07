/**
 * @param {string} s
 * @return {string} s with only the first occurrence of each character
 */
function removeDuplicateChars(s) {
  const seen = new Set();
  const out = [];

  for (const ch of s) {
    // Keep a character only the first time we meet it.
    if (!seen.has(ch)) {
      seen.add(ch);
      out.push(ch);
    }
  }
  return out.join('');
}
