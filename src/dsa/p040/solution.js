/**
 * @param {string[]} strs
 * @return {string[][]} groups of anagrams, any order
 */
function groupAnagrams(strs) {
  const groups = new Map(); // sorted letters -> words

  for (const word of strs) {
    // All anagrams share the same sorted-letter key, e.g. "eat" / "tea" -> "aet".
    const key = word.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
