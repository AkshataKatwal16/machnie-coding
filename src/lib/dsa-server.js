// Reads every DSA question folder from src/dsa on the server.
import fs from 'fs';
import path from 'path';
import { DSA_STARTER } from '@/data/dsa';

const DIR = path.join(process.cwd(), 'src', 'dsa');
const read = (dir, file, fallback) => {
  const p = path.join(dir, file);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : fallback;
};

export function loadDsaQuestions() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((d) => /^p\d+$/.test(d))
    .map((d) => {
      const dir = path.join(DIR, d);
      const meta = JSON.parse(read(dir, 'meta.json', '{}'));
      return {
        compare: 'exact',
        inPlace: false,
        related: [],
        ...meta,
        starter: read(dir, 'starter.js', DSA_STARTER),
        solution: read(dir, 'solution.js', '// Solution coming soon\n'),
      };
    })
    .sort((a, b) => a.id - b.id);
}
