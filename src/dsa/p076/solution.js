/**
 * @param {number[]} nums1 sorted
 * @param {number[]} nums2 sorted
 * @return {number} the median of the combined elements
 */
function findMedianSortedArrays(nums1, nums2) {
  // Binary search on the smaller array.
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);

  const m = nums1.length;
  const n = nums2.length;
  const half = Math.floor((m + n + 1) / 2); // size of the left half
  let lo = 0;
  let hi = m;

  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2); // elements taken from nums1
    const j = half - i;                  // elements taken from nums2

    const L1 = i > 0 ? nums1[i - 1] : -Infinity;
    const R1 = i < m ? nums1[i] : Infinity;
    const L2 = j > 0 ? nums2[j - 1] : -Infinity;
    const R2 = j < n ? nums2[j] : Infinity;

    if (L1 <= R2 && L2 <= R1) {
      // Correct partition: everything on the left <= everything on the right.
      if ((m + n) % 2 === 1) return Math.max(L1, L2);
      return (Math.max(L1, L2) + Math.min(R1, R2)) / 2;
    }
    if (L1 > R2) hi = i - 1; // took too many from nums1
    else lo = i + 1;         // took too few from nums1
  }
  return 0; // unreachable for valid input
}
