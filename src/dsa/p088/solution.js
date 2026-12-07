/**
 * @param {number[][]} matrix
 * @return {number[][]} the n x m transpose
 */
function transpose(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const result = [];
  for (let j = 0; j < cols; j++) {
    const newRow = new Array(rows);
    for (let i = 0; i < rows; i++) newRow[i] = matrix[i][j];
    result.push(newRow);
  }
  return result;
}
