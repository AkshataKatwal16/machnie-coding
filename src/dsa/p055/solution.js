/**
 * @param {string} s
 * @return {boolean} true if s is a palindrome (case-sensitive)
 */
function isPalindrome(s) {
  let left = 0;
  let right = s.length - 1;

  // Compare mirrored characters, moving inwards.
  while (left < right) {
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}
