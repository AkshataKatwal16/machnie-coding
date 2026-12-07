/**
 * Rotates the matrix 90° clockwise in place.
 * @param {number[][]} matrix
 * @return {void}
 */
function rotate(matrix) {
  const n = matrix.length;

  // 1) Transpose: swap across the main diagonal (only j > i, or we'd undo it).
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const tmp = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = tmp;
    }
  }

  // 2) Reverse each row.
  for (const row of matrix) {
    for (let l = 0, r = n - 1; l < r; l++, r--) {
      const tmp = row[l];
      row[l] = row[r];
      row[r] = tmp;
    }
  }
}
