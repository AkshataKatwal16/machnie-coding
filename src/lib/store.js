// Server-only progress store.
//   - Locally (npm run dev): the JSON file data/user-data.json, as before.
//   - On Vercel: Upstash Redis (set up from the Vercel dashboard → Storage → Upstash Redis), because Vercel
//     can't keep files. The first time, it is filled from the data/user-data.json committed to the repo.
// Both hold the same object, so the API routes don't care which one is used.
import { promises as fs } from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'user-data.json');
// `dsa` and `rn` (React Native) hold the other tracks with the same shape (their ids overlap the React ids).
const EMPTY_TRACK = () => ({ solved: {}, code: {}, notes: {}, lastOpened: null });
const EMPTY = () => ({ ...EMPTY_TRACK(), dsa: EMPTY_TRACK(), rn: EMPTY_TRACK(), updatedAt: null });
const normalise = (d) => {
  const data = { ...EMPTY(), ...d };
  data.dsa = { ...EMPTY_TRACK(), ...data.dsa };
  data.rn = { ...EMPTY_TRACK(), ...data.rn };
  return data;
};

// ---------- Upstash Redis (REST API, no extra package) ----------
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY = process.env.PROGRESS_KEY || 'rmcp:user-data';
export const usesDatabase = Boolean(REDIS_URL && REDIS_TOKEN);

async function redis(command) {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`Database error: ${body.error || res.status}`);
  return body.result;
}

async function readFile() {
  try {
    return normalise(JSON.parse(await fs.readFile(FILE, 'utf8')));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw new Error(`Could not read ${FILE}: ${e.message}`); // never silently overwrite a corrupt file
  }
}

export async function readStore() {
  if (!usesDatabase) return (await readFile()) ?? EMPTY();
  const raw = await redis(['GET', REDIS_KEY]);
  if (raw) return normalise(JSON.parse(raw));
  // Empty database: start from the progress committed to the repo, and save it there.
  const seed = (await readFile().catch(() => null)) ?? EMPTY();
  await redis(['SET', REDIS_KEY, JSON.stringify(seed), 'NX']); // NX: never overwrite existing data
  return normalise(JSON.parse((await redis(['GET', REDIS_KEY])) ?? JSON.stringify(seed)));
}

async function writeStore(data) {
  if (usesDatabase) {
    await redis(['SET', REDIS_KEY, JSON.stringify(data)]);
    return;
  }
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
