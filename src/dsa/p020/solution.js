/**
 * @param {number[]} height
 * @return {number}
 */
function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  while (left < right) {
    const h = Math.min(height[left], height[right]);
    best = Math.max(best, (right - left) * h);
    // The shorter line limits the area, so it is the one worth replacing.
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
}
