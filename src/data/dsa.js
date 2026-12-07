// Shared constants for the DSA track (safe for both server and client).
// The question content lives in src/dsa/pNNN/ and is read on the server (src/lib/dsa-server.js).

export const DSA_LEVELS = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

export const DSA_CATEGORIES = [
  { key: 'arrays', label: 'Array Manipulation', range: '1–15' },
  { key: 'two-pointers', label: 'Two Pointers', range: '16–25' },
  { key: 'sliding-window', label: 'Sliding Window', range: '26–35' },
  { key: 'hashing', label: 'HashMap and HashSet', range: '36–45' },
  { key: 'prefix-kadane', label: "Prefix Sum and Kadane's Algorithm", range: '46–53' },
  { key: 'strings', label: 'String Manipulation', range: '54–68' },
  { key: 'binary-search', label: 'Binary Search', range: '69–76' },
  { key: 'sorting', label: 'Sorting and Intervals', range: '77–83' },
  { key: 'matrix', label: 'Matrix', range: '84–90' },
  { key: 'stack', label: 'Stack and Advanced Array Problems', range: '91–100' },
];

export const DSA_STEPS = [
  { title: 'Clarify', minutes: 3, tip: 'Restate the problem, ask about input size, duplicates, negatives and empty input.' },
  { title: 'Brute force', minutes: 4, tip: 'Say the simplest correct idea and its complexity before optimising.' },
  { title: 'Optimise', minutes: 6, tip: 'Look for a pattern: two pointers, sliding window, hashing, prefix sums, binary search.' },
  { title: 'Code', minutes: 12, tip: 'Write clean code with good names, then dry-run it on a small example.' },
  { title: 'Test and analyse', minutes: 5, tip: 'Run the edge cases and state the final time and space complexity.' },
];

export const DSA_STARTER = `function solve(input) {
  // TODO: write your solution here
}
`;
