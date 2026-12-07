// Reads every question folder from src/questions on the server (replaces Vite's import.meta.glob).
import fs from 'fs';
import path from 'path';
import { DEFAULT_STARTER, PRIORITY } from '@/data/questions';

const DIR = path.join(process.cwd(), 'src', 'questions');
const read = (dir, file, fallback) => {
  const p = path.join(dir, file);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : fallback;
};

export function loadQuestions() {
  const priority = new Set(PRIORITY.map((p) => p.id));
  return fs
    .readdirSync(DIR)
    .filter((d) => /^q\d+$/.test(d))
    .map((d) => {
      const dir = path.join(DIR, d);
      const meta = JSON.parse(read(dir, 'meta.json', '{}'));
      return {
        ...meta,
        priority: priority.has(meta.id),
        starter: read(dir, 'starter.jsx', DEFAULT_STARTER),
        solution: read(dir, 'solution.jsx', '// Solution coming soon\nexport default function App() { return null; }\n'),
        css: read(dir, 'styles.css', '/* your styles */\n'),
      };
    })
    .sort((a, b) => a.id - b.id);
}
