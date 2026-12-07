/**
 * @param {string} s
 * @param {string} t
 * @return {boolean} true if t is an anagram of s
 */
function isAnagram(s, t) {
  if (s.length !== t.length) return false;

  // One counter per letter: +1 for s, -1 for t.
  const count = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    count[s.charCodeAt(i) - 97]++;
    count[t.charCodeAt(i) - 97]--;
  }

  // Anagrams leave every counter at zero.
  for (const c of count) if (c !== 0) return false;
  return true;
}
