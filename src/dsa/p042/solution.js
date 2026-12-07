/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number} number of subarrays summing to k
 */
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); // running sum -> how many times seen (empty prefix = 0)
  let sum = 0;
  let count = 0;

  for (const x of nums) {
    sum += x;
    // Every earlier running sum equal to sum - k starts a subarray that ends here with total k.
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}
