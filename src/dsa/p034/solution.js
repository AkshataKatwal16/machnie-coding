/**
 * @param {string} s
 * @param {string} p
 * @return {number[]} start indices of anagrams of p in s, increasing
 */
function findAnagrams(s, p) {
  const m = p.length;
  const result = [];
  if (m > s.length) return result;

  const need = new Array(26).fill(0);
  const have = new Array(26).fill(0);
  for (let i = 0; i < m; i++) need[p.charCodeAt(i) - 97]++;

  let matches = 0;
  for (let c = 0; c < 26; c++) if (need[c] === 0) matches++; // empty window matches zeros

  // Change one letter's count and keep 'matches' in sync.
  const update = (c, delta) => {
    if (have[c] === need[c]) matches--;
    have[c] += delta;
    if (have[c] === need[c]) matches++;
  };

  for (let i = 0; i < s.length; i++) {
    update(s.charCodeAt(i) - 97, 1); // entering
    if (i >= m) update(s.charCodeAt(i - m) - 97, -1); // leaving
    if (i >= m - 1 && matches === 26) result.push(i - m + 1);
  }
  return result;
}
