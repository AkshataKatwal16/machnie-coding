/**
 * @param {number[]} nums - values 0, 1, 2; sorted in place
 * @return {void}
 */
function sortColors(nums) {
  let low = 0; // nums[0..low-1] are 0s
  let mid = 0; // nums[low..mid-1] are 1s
  let high = nums.length - 1; // nums[high+1..] are 2s

  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++;
      mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--; // don't move mid: the swapped-in value is unchecked
    }
  }
}
