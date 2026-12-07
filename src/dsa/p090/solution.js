/**
 * @param {number[][]} matrix
 * @return {number} max sum of any non-empty rectangular submatrix
 */
function maxSubmatrixSum(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let best = -Infinity;

  for (let left = 0; left < cols; left++) {
    // rowSum[i] = sum of matrix[i][left..right]
    const rowSum = new Array(rows).fill(0);
    for (let right = left; right < cols; right++) {
      for (let i = 0; i < rows; i++) rowSum[i] += matrix[i][right];
      best = Math.max(best, kadane(rowSum));
    }
  }
  return best;
}

/**
 * Maximum sum of a non-empty contiguous subarray.
 * @param {number[]} arr
 * @return {number}
 */
function kadane(arr) {
  let current = arr[0];
  let best = arr[0];
  for (let i = 1; i < arr.length; i++) {
    // Either extend the previous run or start fresh here.
    current = Math.max(arr[i], current + arr[i]);
    best = Math.max(best, current);
  }
  return best;
}
