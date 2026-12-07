/**
 * @param {string} s
 * @return {boolean} true if s is a palindrome after deleting at most one character
 */
function validPalindrome(s) {
  // Plain palindrome check on s[left..right].
  const isPal = (left, right) => {
    while (left < right) {
      if (s[left] !== s[right]) return false;
      left++;
      right--;
    }
    return true;
  };

  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (s[left] !== s[right]) {
      // Spend the single deletion on either the left or the right character.
      return isPal(left + 1, right) || isPal(left, right - 1);
    }
    left++;
    right--;
  }
  return true;
}
