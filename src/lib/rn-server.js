// Reads every React Native question folder from src/rn on the server.
import fs from 'fs';
import path from 'path';
import { RN_PRIORITY, RN_STARTER } from '@/data/rn';

const DIR = path.join(process.cwd(), 'src', 'rn');
const read = (dir, file, fallback) => {
  const p = path.join(dir, file);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : fallback;
};

export function loadRnQuestions() {
  if (!fs.existsSync(DIR)) return [];
  const priority = new Set(RN_PRIORITY.map((p) => p.id));
  return fs
    .readdirSync(DIR)
    .filter((d) => /^r\d+$/.test(d))
    .map((d) => {
      const dir = path.join(DIR, d);
      const meta = JSON.parse(read(dir, 'meta.json', '{}'));
      return {
        ...meta,
        priority: priority.has(meta.id),
        starter: read(dir, 'starter.jsx', RN_STARTER),
        solution: read(dir, 'solution.jsx', '// Solution coming soon\nexport default function App() { return null; }\n'),
        css: '', // React Native styles live in StyleSheet.create inside App.js
      };
    })
    .sort((a, b) => a.id - b.id);
}
