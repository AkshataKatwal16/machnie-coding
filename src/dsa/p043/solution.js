/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number[]} the k most frequent values, any order
 */
function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);

  // bucket[f] = values that appear exactly f times (f is at most nums.length).
  const bucket = Array.from({ length: nums.length + 1 }, () => []);
  for (const [value, f] of freq) bucket[f].push(value);

  const result = [];
  for (let f = bucket.length - 1; f > 0 && result.length < k; f--) {
    for (const value of bucket[f]) {
      result.push(value);
      if (result.length === k) break;
    }
  }
  return result;
}
