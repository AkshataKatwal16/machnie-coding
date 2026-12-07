/**
 * @param {number[]} nums
 * @return {number[]} a sorted (ascending) array
 */
function mergeSort(nums) {
  if (nums.length <= 1) return nums.slice();
  const mid = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  return merge(left, right);
}

/**
 * Merge two sorted arrays into one sorted array.
 * @param {number[]} a
 * @param {number[]} b
 * @return {number[]}
 */
function merge(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    // "<=" takes from the left on ties, which keeps the sort stable.
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}
