// npm run progress:sync
// Merges your local data/user-data.json with the copy on GitHub (saved by the website), then commits
// and pushes the result, so the local app and the website have the same progress.
// Merge rules: solved = union (earliest date), code = newest savedAt wins, notes = local wins if set,
// otherwise GitHub's. Nothing is deleted. A backup of the local file is written to data/ first.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const FILE = 'data/user-data.json';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const EMPTY = () => ({ solved: {}, code: {}, notes: {}, lastOpened: null });
const norm = (d = {}) => ({ ...EMPTY(), ...d, dsa: { ...EMPTY(), ...d.dsa }, rn: { ...EMPTY(), ...d.rn } });

function mergeTrack(local, remote) {
  const solved = { ...remote.solved };
  for (const [id, at] of Object.entries(local.solved)) solved[id] = solved[id] && solved[id] < at ? solved[id] : at;
  const code = { ...remote.code };
  for (const [id, c] of Object.entries(local.code)) if (!code[id] || (c.savedAt ?? '') >= (code[id].savedAt ?? '')) code[id] = c;
  const notes = { ...remote.notes };
  for (const [id, n] of Object.entries(local.notes)) if (n) notes[id] = n;
  return { ...remote, ...local, solved, code, notes, lastOpened: local.lastOpened ?? remote.lastOpened };
}

git('fetch', 'origin');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const local = norm(fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {});
let remote = norm();
try {
  remote = norm(JSON.parse(git('show', `origin/${branch}:${FILE}`)));
} catch {
  /* not on GitHub yet */
}

if (fs.existsSync(FILE)) fs.copyFileSync(FILE, `data/user-data.backup-${Date.now()}.json.tmp`);
const merged = { ...mergeTrack(local, remote), dsa: mergeTrack(local.dsa, remote.dsa), rn: mergeTrack(local.rn, remote.rn) };
merged.updatedAt = new Date().toISOString();
fs.writeFileSync(FILE, JSON.stringify(merged, null, 2) + '\n');

const count = (d) => Object.keys(d.solved).length + Object.keys(d.dsa.solved).length + Object.keys(d.rn.solved).length;
console.log(`local ${count(local)} solved, GitHub ${count(remote)} solved → merged ${count(merged)} solved`);

git('add', FILE);
try {
  git('commit', '-m', 'Save progress (local)', '--', FILE);
} catch {
  /* nothing changed */
}
// Our commit already contains GitHub's data merged in, so keep our version of the file when rebasing.
git('pull', '--rebase', '--autostash', '-X', 'theirs', 'origin', branch);
git('push', 'origin', branch);
console.log('✓ progress synced with GitHub');
