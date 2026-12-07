# Question folder conventions

Each question lives in `src/questions/qNN/` (NN = zero-padded 01..50) with exactly 4 files:

- `meta.json`
  ```json
  {
    "id": 1,
    "title": "Create a Counter App",
    "level": "basic",                 // basic | intermediate | advanced
    "concepts": ["useState"],
    "description": "1-3 sentence problem statement, interview style.",
    "requirements": ["Concrete, testable requirement", "..."],   // 4-7 items
    "edgeCases": ["...", "..."],                                // 2-4 items
    "hints": ["...", "..."]                                     // 2-3 items, nudge, don't give away
  }
  ```
- `starter.jsx` – what the learner starts with: imports, `export default function App()`,
  minimal skeleton + `// TODO:` comments. Must compile and render something (a heading is fine).
- `solution.jsx` – complete, idiomatic, interview-quality reference solution (clean, commented where
  it teaches something, handles the listed edge cases). Typically 30–120 lines.
- `styles.css` – CSS used by BOTH starter and solution (the learner can edit it). Keep it tidy and modern.
  Do NOT `import './styles.css'` from JSX – the runner injects it automatically.

## Runtime rules (code runs in a browser iframe, compiled by Babel `react` preset + ES modules→CJS)
- Must `export default` the root component (named `App`).
- Only these imports are available: `react`, `react-dom`, `react-router-dom` (v6). Nothing else.
- Use `MemoryRouter` (not BrowserRouter) – the preview runs in an `about:srcdoc` iframe.
- Modern browser JS is fine (optional chaining, async/await, etc). No TypeScript.
- Everything in ONE file (custom hooks + a small demo App that uses them).
- Network: use public APIs – `https://jsonplaceholder.typicode.com/...` or `https://dummyjson.com/...`
  (e.g. `https://dummyjson.com/products?limit=10&skip=0`, `https://dummyjson.com/products/search?q=phone`,
  `https://dummyjson.com/users/search?q=jo`). Always handle loading + error states and abort/ignore stale requests.
- Simulate "real-time"/server behaviour with setTimeout where no API exists (e.g. chat bot replies, login).
- `console.log` output is shown in the platform's console panel.
- A base stylesheet already sets: `body{font-family:system-ui;padding:16px;color:#1f2937}`,
  `*{box-sizing:border-box}`, and basic button/input styling. Your styles.css can override.

Validate with: `npm run check` (or `node scripts/check-questions.mjs q01 q02`).
