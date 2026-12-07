/**
 * @param {string} s
 * @param {string} t
 * @return {string} the shortest substring of s containing all of t, or ""
 */
function minWindow(s, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) || 0) + 1);
  const required = need.size; // distinct characters that must be satisfied

  const have = new Map();
  let formed = 0;
  let bestStart = 0;
  let bestLen = Infinity;
  let left = 0;

  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    have.set(c, (have.get(c) || 0) + 1);
    if (need.has(c) && have.get(c) === need.get(c)) formed++;

    // Window is valid → record it, then try to shrink from the left.
    while (formed === required) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const out = s[left];
      have.set(out, have.get(out) - 1);
      if (need.has(out) && have.get(out) < need.get(out)) formed--;
      left++;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}
