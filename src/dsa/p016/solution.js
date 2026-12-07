/**
 * @param {number[]} numbers - sorted in non-decreasing order
 * @param {number} target
 * @return {number[]} [i, j] with i < j
 */
function twoSumSorted(numbers, target) {
  let left = 0;
  let right = numbers.length - 1;

  while (left < right) {
    const sum = numbers[left] + numbers[right];
    if (sum === target) return [left, right];
    // Too small -> need a bigger left value; too big -> need a smaller right value.
    if (sum < target) left++;
    else right--;
  }
  return [];
}
