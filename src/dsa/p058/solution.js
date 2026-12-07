/**
 * @param {string} s
 * @return {number} index of the first non-repeating character, or -1
 */
function firstUniqChar(s) {
  // Pass 1: count every letter.
  const count = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) count[s.charCodeAt(i) - 97]++;

  // Pass 2: the first letter with count 1 wins.
  for (let i = 0; i < s.length; i++) {
    if (count[s.charCodeAt(i) - 97] === 1) return i;
  }
  return -1;
}
