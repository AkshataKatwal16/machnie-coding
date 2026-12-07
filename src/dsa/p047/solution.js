/**
 * @param {number[]} nums
 * @param {number[][]} queries [[left, right], ...] inclusive
 * @return {number[]} sum for each query
 */
function rangeSum(nums, queries) {
  // prefix[i] = sum of nums[0..i-1]; the leading 0 handles left = 0.
  const prefix = new Array(nums.length + 1);
  prefix[0] = 0;
  for (let i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];

  return queries.map(([left, right]) => prefix[right + 1] - prefix[left]);
}
