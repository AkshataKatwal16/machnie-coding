/**
 * @param {number[]} nums1 sorted in non-decreasing order
 * @param {number[]} nums2 sorted in non-decreasing order
 * @return {number[]} a new sorted array with all elements of both
 */
function mergeSortedArrays(nums1, nums2) {
  const merged = [];
  let i = 0;
  let j = 0;

  // Take the smaller front element each time (<= keeps it stable).
  while (i < nums1.length && j < nums2.length) {
    if (nums1[i] <= nums2[j]) merged.push(nums1[i++]);
    else merged.push(nums2[j++]);
  }

  // One array is exhausted; the rest of the other is already sorted.
  while (i < nums1.length) merged.push(nums1[i++]);
  while (j < nums2.length) merged.push(nums2[j++]);
  return merged;
}
