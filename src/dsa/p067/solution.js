/**
 * @param {string} num1
 * @param {string} num2
 * @return {string} num1 × num2 as a string
 */
function multiply(num1, num2) {
  const m = num1.length;
  const n = num2.length;
  // An m-digit × n-digit product fits in m + n digits.
  const pos = new Array(m + n).fill(0);

  for (let i = m - 1; i >= 0; i--) {
    const d1 = num1.charCodeAt(i) - 48;
    for (let j = n - 1; j >= 0; j--) {
      const d2 = num2.charCodeAt(j) - 48;
      // Digit pair (i, j) lands on positions i + j (carry) and i + j + 1 (digit).
      const sum = d1 * d2 + pos[i + j + 1];
      pos[i + j + 1] = sum % 10;
      pos[i + j] += Math.floor(sum / 10);
    }
  }

  // Skip leading zeros.
  let k = 0;
  while (k < pos.length - 1 && pos[k] === 0) k++;
  return pos.slice(k).join('');
}
