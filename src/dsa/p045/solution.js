/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @param {number[]} nums3
 * @param {number[]} nums4
 * @return {number} number of zero-sum tuples
 */
function fourSumCount(nums1, nums2, nums3, nums4) {
  // Count every pair sum from the first two arrays.
  const pairSums = new Map();
  for (const a of nums1) {
    for (const b of nums2) {
      pairSums.set(a + b, (pairSums.get(a + b) || 0) + 1);
    }
  }

  // a + b + c + d = 0  <=>  a + b = -(c + d)
  let count = 0;
  for (const c of nums3) {
    for (const d of nums4) {
      count += pairSums.get(-(c + d)) || 0;
    }
  }
  return count;
}
