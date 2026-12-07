/**
 * @param {number[][]} matrix rows and columns sorted ascending
 * @param {number} target
 * @return {boolean}
 */
function searchMatrix(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;

  // Start at the top-right corner.
  let row = 0;
  let col = matrix[0].length - 1;

  while (row < matrix.length && col >= 0) {
    const value = matrix[row][col];
    if (value === target) return true;
    if (value > target) col--; // whole column below is even bigger
    else row++; // whole row to the left is even smaller
  }
  return false;
}
