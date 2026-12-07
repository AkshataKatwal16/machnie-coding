# React + React Native + DSA Interview Practice Platform

A local practice platform with three tracks:

- **React**: 50 React machine coding interview questions (basic → advanced).
- **React Native**: 30 React Native machine coding questions (basic → advanced), run live in a phone preview.
- **DSA**: 100 data structures and algorithms questions in JavaScript, in 10 patterns (arrays, two pointers,
  sliding window, hashing, prefix sum / Kadane, strings, binary search, sorting and intervals, matrix, stack).

Switch tracks with the **⚛ React / 📱 Native / { } DSA** toggle at the top of the sidebar.
Write code in the browser, see the output live, inspect `console.log` output, compare with a reference
solution and track your progress.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (Next.js)
# or: npm run build && npm start
```

## Features

- **50 questions** in 3 levels (Basic 1–15, Intermediate 16–35, Advanced 36–50). Each has a problem
  statement, requirements, edge cases, hints, starter code and a reference solution.
- **Live code editor** (CodeMirror, JSX + CSS tabs) with **auto-run**, or press **Ctrl+Enter / Ctrl+S**.
- **Live output preview** in an isolated iframe. Each run gets a fresh iframe, so timers and listeners never leak.
- **Console panel**: `console.log / warn / error` output, runtime errors and syntax errors with line numbers.
- **Solution tab**: hidden until you reveal it. You can preview the solution's output side by side with
  yours ("My output" / "Solution output") or copy it into your editor.
- **Progress is saved on the server.** Your solved status (with the date), code and notes are stored by
  Next.js API routes in a JSON file, `data/user-data.json`. No database is needed. Everything is still there
  next time you open the app, in any browser. Code autosaves 0.8 s after you stop typing (see the
  "✓ Saved" indicator) and is also flushed when you close the tab.
  Back up or move your progress by copying that one file. To start over, delete it.
- **Progress tracking**: mark questions as solved. The ★ priority checklist (15 must-practise questions) has a reset
  button, and the home page has "Continue where you left off".
- **Interview mode timer**: 33 min, guided through the 5 phases (understand 2m → structure 3m →
  implement 20m → edge cases 5m → explain 3m).
- Search and filter by level, concept, priority or status.

Available imports inside the editor: `react`, `react-dom`, `react-router-dom` (v6, use `MemoryRouter`).
API questions use public APIs (dummyjson.com / jsonplaceholder), so they need an internet connection.

## React Native track

- Open it at `#/rn` (question N is `#/rn/N`). 30 questions in 3 levels (Basic 1–10, Intermediate 11–20,
  Advanced 21–30), each with a problem statement, requirements, edge cases, hints, starter code and a reference solution.
- Write React Native code in `App.js` and style it with `StyleSheet.create`. The code runs on
  **react-native-web** inside a phone-sized preview (375 px), so `Dimensions` reports the phone screen.
- Available imports: `react`, `react-native`, `@react-native-async-storage/async-storage` (uses localStorage),
  `expo-image-picker` (opens the browser file chooser), `@react-native-community/netinfo` (follows the browser's
  online/offline state), `@reduxjs/toolkit` and `react-redux`. Navigation, gesture-handler and reanimated aren't
  available: the questions use a small state-based navigator, `PanResponder` and `Animated` instead.
- Browser versions of native-only behaviour: `Alert.alert` uses browser dialogs, and pull to refresh
  (`RefreshControl` / FlatList `onRefresh`) works by dragging down with the mouse or scrolling up with the wheel at the top.
- These are bundled into `public/vendor/react-native.js` from `scripts/rn-vendor-entry.js` by `scripts/copy-vendor.mjs`
  (it runs automatically before `npm run dev` / `npm run build`).
- Progress, code and notes are saved in `data/user-data.json` under the `rn` key (API: `/api/rn/progress`, `/api/rn/questions/:id`).

## DSA track

- Open it at `#/dsa` (question N is `#/dsa/N`). Each question has a problem statement, examples,
  constraints, hints, starter code, a reference solution with the approach and time/space complexity.
- Write a plain JavaScript function in `solution.js` (keep the function name from the starter).
- **▶ Run examples** (Ctrl+Enter) runs the examples. **✔ Submit all tests** (Ctrl+Shift+Enter) also runs
  the edge-case tests. Passing every test marks the question as solved.
- Code runs in a **Web Worker** (`public/dsa-worker.js`) with a 4 second limit, so an infinite loop
  can't freeze the page. `console.log` output appears in the console panel.
- Progress, code and notes are saved in the same `data/user-data.json`, under the `dsa` key.

## Deploy (Vercel)

1. vercel.com → Add New Project → import this GitHub repo → Deploy (no settings needed).
2. In the project: Storage → Upstash Redis → Create, and connect it to the project. Then redeploy.

On Vercel the same API routes save progress to Upstash Redis instead of the JSON file (see `src/lib/store.js`).
The first request fills the empty database from the committed `data/user-data.json`, so existing progress is kept.
Locally (`npm run dev`) nothing changes: progress is saved in `data/user-data.json`.
Use **⬇ Download progress** in the sidebar to download a backup copy at any time.

## API (Next.js route handlers, no DB)

| Method | Route | Body | Purpose |
|---|---|---|---|
| GET | `/api/progress` |  | `{ solved: {id: date}, lastOpened, savedCode: [ids] }` |
| POST | `/api/progress` | `{ id, solved }` | mark / unmark a question as solved |
| DELETE | `/api/progress` | `{ ids? }` | reset solved status (all or some) |
| GET | `/api/questions/:id` |  | `{ code: {js, css} or null, notes, solvedAt }` |
| PUT/POST | `/api/questions/:id` | `{ code?, notes?, opened? }` | save code and notes (`code: null` resets to the starter) |
| GET | `/api/export` |  | the whole progress object (backup / download) |
| POST | `/api/import` | `{ solved, code, notes }` | one-time import of old browser (localStorage) progress |

The DSA and React Native tracks have the same routes under `/api/dsa/…` and `/api/rn/…`, with `code: { js }`.

Writes are queued and atomic (temp file + rename), so concurrent saves can't corrupt the file.

## Project structure

```
src/
  app/                    Next.js app router: page.jsx, layout.jsx, api/* route handlers
  lib/store.js            JSON-file store (data/user-data.json)
  lib/api.js              client fetch helpers
  lib/questions-server.js reads question folders on the server
  questions/qNN/          one folder per question
    meta.json             title, level, concepts, description, requirements, edgeCases, hints
    starter.jsx           code the learner starts with
    solution.jsx          reference solution
    styles.css            CSS used by both
  runner/                 Babel compile + iframe preview
  components/             Platform, Sidebar, Home, QuestionView, editor, console, timer
data/user-data.json       your progress (created automatically, git-ignored)
scripts/check-questions.mjs   validates every question folder (npm run check)
scripts/next.mjs              runs Next with an upper-case drive letter (Windows fix)
src/dsa/pNNN/             one folder per DSA question: meta.json (incl. tests), starter.js, solution.js
src/components/dsa/       DSA sidebar, home, question view, test runner hook
public/dsa-worker.js      DSA test runner (Web Worker, also used by scripts/check-dsa.mjs)
scripts/check-dsa.mjs     validates DSA folders and runs every solution against its tests (npm run check:dsa)
src/rn/rNN/               one folder per React Native question: meta.json, starter.jsx, solution.jsx
scripts/rn-vendor-entry.js  react-native-web + browser shims, bundled to public/vendor/react-native.js
scripts/check-rn.mjs      validates React Native folders and server-renders every file (npm run check:rn)
```

### Adding a question
Create `src/questions/q51/` with the 4 files (see `src/questions/CONVENTIONS.md`), then run `npm run check`.
For a React Native question, create `src/rn/r31/` (see `src/rn/CONVENTIONS.md`) and run `npm run check:rn`.
For a DSA question, create `src/dsa/p101/` (see `src/dsa/CONVENTIONS.md`) and run `npm run check:dsa`.
