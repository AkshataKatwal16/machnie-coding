/**
 * @param {number[]} nums1 sorted ascending
 * @param {number[]} nums2 sorted ascending
 * @return {number} median of all elements
 */
function findMedianSortedArrays(nums1, nums2) {
  const total = nums1.length + nums2.length;
  const target = Math.floor(total / 2); // index of the (upper) middle element
  let i = 0;
  let j = 0;
  let prev = 0;
  let curr = 0;

  // Merge-walk up to and including index "target", keeping the last two values.
  for (let k = 0; k <= target; k++) {
    prev = curr;
    if (j >= nums2.length || (i < nums1.length && nums1[i] <= nums2[j])) {
      curr = nums1[i++];
    } else {
      curr = nums2[j++];
    }
  }

  return total % 2 === 1 ? curr : (prev + curr) / 2;
}
