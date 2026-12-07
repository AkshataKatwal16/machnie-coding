// Server-only JSON file store (no database). All user data lives in data/user-data.json.
import { promises as fs } from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'user-data.json');
// `dsa` and `rn` (React Native) hold the other tracks with the same shape (their ids overlap the React ids).
const EMPTY_TRACK = () => ({ solved: {}, code: {}, notes: {}, lastOpened: null });
const EMPTY = () => ({ ...EMPTY_TRACK(), dsa: EMPTY_TRACK(), rn: EMPTY_TRACK(), updatedAt: null });

export async function readStore() {
  try {
    const data = { ...EMPTY(), ...JSON.parse(await fs.readFile(FILE, 'utf8')) };
    data.dsa = { ...EMPTY_TRACK(), ...data.dsa };
    data.rn = { ...EMPTY_TRACK(), ...data.rn };
    return data;
  } catch (e) {
    if (e.code === 'ENOENT') return EMPTY();
    throw new Error(`Could not read ${FILE}: ${e.message}`); // never silently overwrite a corrupt file
  }
}

async function writeStore(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  try {
    await fs.rename(tmp, FILE); // atomic replace → file is never half-written
  } catch {
    await fs.writeFile(FILE, JSON.stringify(data, null, 2)); // Windows can refuse rename if the file is locked
    await fs.rm(tmp, { force: true });
  }
}

// Serialise all writes (shared across route bundles via globalThis) so concurrent requests can't clobber each other.
export function updateStore(mutate) {
  const prev = globalThis.__rmcpQueue ?? Promise.resolve();
  const run = prev.then(async () => {
    const data = await readStore();
    const result = await mutate(data);
    data.updatedAt = new Date().toISOString();
    await writeStore(data);
    return result === undefined ? data : result;
  });
  globalThis.__rmcpQueue = run.catch(() => {});
  return run;
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 1000 ? id : null;
}

const MAX = 500_000;
export const isText = (v) => typeof v === 'string' && v.length <= MAX;

export const bad = (message, status = 400) => Response.json({ error: message }, { status });

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
