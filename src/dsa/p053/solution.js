/**
 * @param {number[]} nums
 * @param {number} k
 * @return {boolean}
 */
function checkSubarraySum(nums, k) {
  const firstIndex = new Map([[0, -1]]); // remainder -> earliest index (empty prefix at -1)
  let rem = 0;

  for (let j = 0; j < nums.length; j++) {
    rem = (rem + nums[j]) % k;
    if (firstIndex.has(rem)) {
      // Same remainder => the elements in between sum to a multiple of k.
      if (j - firstIndex.get(rem) >= 2) return true;
    } else {
      firstIndex.set(rem, j); // keep only the earliest index
    }
  }
  return false;
}
