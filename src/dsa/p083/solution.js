/**
 * @param {number[][]} intervals sorted, non-overlapping
 * @param {number[]} newInterval
 * @return {number[][]}
 */
function insertInterval(intervals, newInterval) {
  const result = [];
  let [start, end] = newInterval;
  let i = 0;
  const n = intervals.length;

  // 1) Intervals that end before the new one starts.
  while (i < n && intervals[i][1] < start) result.push(intervals[i++]);

  // 2) Intervals that overlap (or touch) the new one: absorb them.
  while (i < n && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  result.push([start, end]);

  // 3) Everything after it.
  while (i < n) result.push(intervals[i++]);
  return result;
}
