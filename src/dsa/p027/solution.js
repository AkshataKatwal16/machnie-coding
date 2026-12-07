/**
 * @param {number[]} nums
 * @param {number} k - window size
 * @return {number[]} average of each window of size k
 */
function averagesOfSubarrays(nums, k) {
  const result = [];
  let sum = 0;

  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= k - 1) {
      // Window nums[i-k+1..i] is full: record it, then drop its first element.
      result.push(sum / k);
      sum -= nums[i - k + 1];
    }
  }
  return result;
}
