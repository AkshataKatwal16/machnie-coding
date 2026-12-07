/**
 * @param {string} s
 * @return {string} the reversed string
 */
function reverseString(s) {
  // Strings are immutable, so work on a character array.
  const chars = s.split('');
  let left = 0;
  let right = chars.length - 1;

  // Swap the outermost pair and move inwards until the pointers meet.
  while (left < right) {
    const tmp = chars[left];
    chars[left] = chars[right];
    chars[right] = tmp;
    left++;
    right--;
  }
  return chars.join('');
}
