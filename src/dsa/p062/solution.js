/**
 * @param {string[]} strs
 * @return {string} the longest common prefix ("" if none)
 */
function longestCommonPrefix(strs) {
  const first = strs[0];

  // Vertical scan: check column i across all strings.
  for (let i = 0; i < first.length; i++) {
    const ch = first[i];
    for (let k = 1; k < strs.length; k++) {
      // A string that is too short or differs here ends the prefix.
      if (i >= strs[k].length || strs[k][i] !== ch) return first.slice(0, i);
    }
  }
  return first;
}
