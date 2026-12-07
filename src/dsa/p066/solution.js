/**
 * @param {string} s
 * @param {string} p
 * @return {number[]} start indices (increasing) of all anagrams of p in s
 */
function findAnagrams(s, p) {
  const result = [];
  const m = p.length;
  if (m > s.length) return result;

  const need = new Array(26).fill(0);
  const win = new Array(26).fill(0);
  for (let i = 0; i < m; i++) {
    need[p.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i) - 97]++;
  }

  // matches = number of letters whose window count equals the needed count.
  let matches = 0;
  for (let c = 0; c < 26; c++) if (need[c] === win[c]) matches++;

  // Update one letter's count by delta and keep "matches" in sync.
  const change = (c, delta) => {
    if (win[c] === need[c]) matches--;
    win[c] += delta;
    if (win[c] === need[c]) matches++;
  };

  for (let start = 0; ; start++) {
    if (matches === 26) result.push(start);
    const end = start + m; // next character to enter the window
    if (end >= s.length) break;
    change(s.charCodeAt(end) - 97, +1);
    change(s.charCodeAt(start) - 97, -1);
  }
  return result;
}
