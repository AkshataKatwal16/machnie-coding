# DSA question folder conventions

Each DSA question lives in `src/dsa/pNNN/` (NNN = zero-padded 001..100) with exactly 3 files.
Validate with `npm run check:dsa` (or `node scripts/check-dsa.mjs p001 p002`). The checker runs
`solution.js` against every example and test, so all expected values must be correct.

## `meta.json`
```json
{
  "id": 1,
  "title": "Find the Largest and Smallest Element",
  "category": "arrays",          // arrays | two-pointers | sliding-window | hashing | prefix-kadane |
                                 // strings | binary-search | sorting | matrix | stack
  "level": "easy",               // easy | medium | hard
  "concepts": ["Array", "Linear scan"],
  "functionName": "findMinMax",
  "params": ["nums"],            // parameter names, in order (used to label test inputs)
  "description": "Interview-style problem statement, 2-4 sentences. Say exactly what to return.",
  "examples": [                  // 2-3, shown on the problem tab AND run as tests
    { "args": [[3, 5, 1, 8, 2]], "expected": [1, 8], "explanation": "Optional short explanation." }
  ],
  "tests": [                     // 6-10 extra hidden-ish tests: edge cases + one larger input
    { "args": [[7]], "expected": [7, 7] }
  ],
  "compare": "exact",            // exact | unordered | unorderedDeep | approx  (see below)
  "inPlace": false,              // true → if the function returns undefined, args[0] (mutated) is checked
  "constraints": ["1 <= nums.length <= 10^5"],
  "hints": ["Nudge, don't give it away", "..."],          // 2-3
  "approach": "2-5 sentences explaining the optimal idea (shown with the solution).",
  "complexity": { "time": "O(n)", "space": "O(1)" },
  "related": [14]                // optional: ids of duplicate / closely related questions
}
```

### `compare` modes
- `exact` – deep equality (default). Order matters.
- `unordered` – the result is an array whose order does not matter (e.g. duplicates found).
- `unorderedDeep` – array of arrays; order of groups AND order inside each group don't matter
  (3Sum, 4Sum, group anagrams).
- `approx` – numbers (or arrays of numbers) compared with 1e-5 tolerance (averages, medians).

### Test data rules
- `args` and `expected` must be plain JSON (numbers, strings, booleans, null, arrays, objects).
  No `Infinity`, `undefined`, `NaN`.
- When several answers are valid, either specify a tie-break rule in the description
  (e.g. "return the indices in increasing order", "return the leftmost") or use a compare mode.
- Inputs are deep-cloned before each test, so in-place mutation is safe.
- Keep inputs small enough to read (one test may be bigger, max ~200 elements).

## `starter.js`
Plain JavaScript, no imports/exports. Just the function signature with a JSDoc and a `// TODO`:
```js
/**
 * @param {number[]} nums
 * @return {number[]} [min, max]
 */
function findMinMax(nums) {
  // TODO: write your solution here
}
```
It must compile and define the function (returning `undefined` is fine).

## `solution.js`
Clean, interview-quality optimal solution with the same function name. Short comments that teach
the key idea. Helper functions are allowed (top-level in the same file). No imports/exports.
Avoid built-ins that make the problem trivial where the question says "without built-in methods".

## Runtime
Code runs in a Web Worker: no DOM, no network. `console.log` output is shown in the console panel.
Each run has a 4 second time limit.
