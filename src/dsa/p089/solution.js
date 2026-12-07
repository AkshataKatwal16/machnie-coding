/**
 * @param {number[][]} mat
 * @return {number[]}
 */
function findDiagonalOrder(mat) {
  if (mat.length === 0 || mat[0].length === 0) return [];
  const m = mat.length;
  const n = mat[0].length;
  const result = [];
  let row = 0;
  let col = 0;

  for (let k = 0; k < m * n; k++) {
    result.push(mat[row][col]);
    if ((row + col) % 2 === 0) {
      // Moving up-right.
      if (col === n - 1) row++;
      else if (row === 0) col++;
      else { row--; col++; }
    } else {
      // Moving down-left.
      if (row === m - 1) col++;
      else if (col === 0) row++;
      else { row++; col--; }
    }
  }
  return result;
}
