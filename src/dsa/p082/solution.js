/**
 * @param {number[][]} intervals
 * @return {number[][]} merged intervals, sorted by start
 */
function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  // Sort a copy by start so overlapping intervals become neighbours.
  const sorted = intervals.map((iv) => [iv[0], iv[1]]).sort((a, b) => a[0] - b[0]);

  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const [start, end] = sorted[i];
    if (start <= last[1]) {
      // Overlaps or touches: extend (the current one may be fully inside).
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
