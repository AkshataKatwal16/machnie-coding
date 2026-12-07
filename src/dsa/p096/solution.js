/**
 * @param {number[]} height
 * @return {number} units of trapped water
 */
function trap(height) {
  const stack = []; // indices with non-increasing heights
  let water = 0;

  for (let i = 0; i < height.length; i++) {
    while (stack.length && height[i] > height[stack[stack.length - 1]]) {
      const bottom = stack.pop();
      if (stack.length === 0) break; // no left wall, water spills out
      const left = stack[stack.length - 1];
      // Fill one horizontal layer between the left wall and bar i.
      const width = i - left - 1;
      const depth = Math.min(height[left], height[i]) - height[bottom];
      water += width * depth;
    }
    stack.push(i);
  }
  return water;
}
