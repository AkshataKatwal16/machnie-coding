/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number} number of subarrays summing to k
 */
function subarraySum(nums, k) {
  // prefixCount[p] = how many prefixes seen so far have sum p.
  // prefix[0] = 0 (the empty prefix) is counted up front.
  const prefixCount = new Map([[0, 1]]);
  let prefix = 0;
  let count = 0;

  for (const x of nums) {
    prefix += x;
    // sum(i..j) = prefix[j + 1] - prefix[i] = k  <=>  prefix[i] = prefix - k
    count += prefixCount.get(prefix - k) || 0;
    prefixCount.set(prefix, (prefixCount.get(prefix) || 0) + 1);
  }
  return count;
}
