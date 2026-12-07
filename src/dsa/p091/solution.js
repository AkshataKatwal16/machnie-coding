/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];

  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else {
      // A closer must match the most recent unclosed opener.
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    }
  }
  // Leftover openers were never closed.
  return stack.length === 0;
}
