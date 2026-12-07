/**
 * @param {string} s1
 * @param {string} s2
 * @return {boolean} true if some window of s2 is a permutation of s1
 */
function checkInclusion(s1, s2) {
  const m = s1.length;
  if (m > s2.length) return false;

  const need = new Array(26).fill(0);
  const have = new Array(26).fill(0);
  for (let i = 0; i < m; i++) {
    need[s1.charCodeAt(i) - 97]++;
    have[s2.charCodeAt(i) - 97]++;
  }
  let matches = 0; // letters whose counts are equal
  for (let c = 0; c < 26; c++) if (need[c] === have[c]) matches++;

  // Change one letter's count and keep 'matches' in sync.
  const update = (c, delta) => {
    if (have[c] === need[c]) matches--;
    have[c] += delta;
    if (have[c] === need[c]) matches++;
  };

  for (let i = m; i < s2.length; i++) {
    if (matches === 26) return true;
    update(s2.charCodeAt(i) - 97, 1); // entering
    update(s2.charCodeAt(i - m) - 97, -1); // leaving
  }
  return matches === 26;
}
