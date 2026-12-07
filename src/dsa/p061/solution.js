/**
 * @param {string} s
 * @return {string} the compressed string, e.g. "aabcccccaaa" → "a2bc5a3"
 */
function compressString(s) {
  const out = [];
  let i = 0;

  while (i < s.length) {
    // Find the end of the current group of equal characters.
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;

    const count = j - i;
    out.push(s[i]);
    if (count > 1) out.push(String(count)); // counts of 1 are omitted
    i = j;
  }
  return out.join('');
}
