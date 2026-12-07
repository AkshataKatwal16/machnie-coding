/**
 * @param {string} s1
 * @param {string} s2
 * @return {string} shortest (leftmost on ties) window of s1 containing s2 as a subsequence
 */
function minWindowSubsequence(s1, s2) {
  let best = '';
  let i = 0;

  while (i < s1.length) {
    // Forward: match s2 in order to find a window end.
    let j = 0;
    while (i < s1.length && j < s2.length) {
      if (s1[i] === s2[j]) j++;
      i++;
    }
    if (j < s2.length) break; // s2 can't be completed any more

    // Backward: from the end, match s2 in reverse to get the tightest start.
    const end = i - 1;
    let start = end;
    j = s2.length - 1;
    while (j >= 0) {
      if (s1[start] === s2[j]) j--;
      start--;
    }
    start++;

    // Strictly shorter only -> the leftmost window wins ties.
    if (best === '' || end - start + 1 < best.length) best = s1.slice(start, end + 1);
    i = start + 1;
  }
  return best;
}
