/**
 * @param {number[]} nums
 * @return {number} the element that appears more than n / 2 times
 */
function majorityElement(nums) {
  let candidate = null;
  let count = 0;

  for (const x of nums) {
    // Counter dropped to 0: everything so far cancelled out, start fresh.
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  // The majority element is guaranteed to exist, so the survivor is the answer.
  return candidate;
}
