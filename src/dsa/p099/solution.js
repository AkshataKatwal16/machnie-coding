/**
 * @param {number[]} nums
 * @return {number} max gap between successive sorted elements
 */
function maximumGap(nums) {
  const n = nums.length;
  if (n < 2) return 0;

  let min = nums[0];
  let max = nums[0];
  for (const x of nums) {
    if (x < min) min = x;
    if (x > max) max = x;
  }
  if (min === max) return 0;

  // Bucket width <= the minimum possible maximum gap, so the answer
  // never lies inside one bucket.
  const size = Math.max(1, Math.floor((max - min) / (n - 1)));
  const count = Math.floor((max - min) / size) + 1;
  const bucketMin = new Array(count).fill(Infinity);
  const bucketMax = new Array(count).fill(-Infinity);

  for (const x of nums) {
    const b = Math.floor((x - min) / size);
    if (x < bucketMin[b]) bucketMin[b] = x;
    if (x > bucketMax[b]) bucketMax[b] = x;
  }

  // Compare each non-empty bucket's min with the previous non-empty bucket's max.
  let best = 0;
  let prevMax = min;
  for (let b = 0; b < count; b++) {
    if (bucketMin[b] === Infinity) continue; // empty bucket
    best = Math.max(best, bucketMin[b] - prevMax);
    prevMax = bucketMax[b];
  }
  return best;
}
