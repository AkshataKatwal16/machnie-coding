/**
 * @param {string} s - lowercase letters
 * @param {number} k - substring length
 * @return {number}
 */
function maxVowels(s, k) {
  const isVowel = (c) => c === 'a' || c === 'e' || c === 'i' || c === 'o' || c === 'u';
  let count = 0;
  for (let i = 0; i < k; i++) if (isVowel(s[i])) count++;

  let best = count;
  for (let i = k; i < s.length && best < k; i++) {
    // Only the entering and leaving characters change the count.
    if (isVowel(s[i])) count++;
    if (isVowel(s[i - k])) count--;
    if (count > best) best = count;
  }
  return best;
}
