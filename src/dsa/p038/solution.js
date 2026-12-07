/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number[]} unique common values, any order
 */
function intersection(nums1, nums2) {
  const inFirst = new Set(nums1);
  const common = new Set(); // a Set keeps each match only once

  for (const x of nums2) {
    if (inFirst.has(x)) common.add(x);
  }
  return [...common];
}
