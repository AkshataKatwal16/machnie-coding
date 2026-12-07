/**
 * @param {string} s
 * @return {string} words in reverse order, separated by single spaces
 */
function reverseWords(s) {
  const words = [];
  let i = s.length - 1;

  while (i >= 0) {
    // Skip spaces between / around words.
    while (i >= 0 && s[i] === ' ') i--;
    if (i < 0) break;

    // s[i] is the last character of a word – walk back to its start.
    const end = i;
    while (i >= 0 && s[i] !== ' ') i--;
    words.push(s.slice(i + 1, end + 1));
  }
  // Scanning from the right already produced the words in reversed order.
  return words.join(' ');
}
