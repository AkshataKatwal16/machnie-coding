import { load as loadStore, record } from './github-sync.js';

// Client-side wrappers for the Next.js API routes.
// On GitHub Pages (static build, no server) the same API saves into the GitHub repo instead.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC === '1';

const send = async (url, method = 'GET', body) => {
  const res = await fetch(url, {
    method,
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
};

// `base` is '/api' for the React track, '/api/dsa' and '/api/rn' for the others (same contract).
const serverTrack = (base) => ({
  progress: () => send(`${base}/progress`),
  setSolved: (id, solved) => send(`${base}/progress`, 'POST', { id, solved }),
  resetSolved: (ids) => send(`${base}/progress`, 'DELETE', ids ? { ids } : {}),
  getQuestion: (id) => send(`${base}/questions/${id}`),
  saveQuestion: (id, patch) => send(`${base}/questions/${id}`, 'PUT', patch),
  // Fire-and-forget save that survives the tab closing.
  beacon: (id, patch) =>
    navigator.sendBeacon?.(`${base}/questions/${id}`, new Blob([JSON.stringify(patch)], { type: 'application/json' })),
});

// ---------- Static mode (GitHub Pages): saved to the repo through the GitHub API ----------
// See src/lib/github-sync.js: changes are applied locally at once, queued in localStorage and
// committed to data/user-data.json, so they are never lost.
/** The whole progress file (same format as data/user-data.json), for "Download progress". */
export const exportProgress = async () => (IS_STATIC ? loadStore() : send('/api/export'));

const staticTrack = (track) => {
  const t = (d) => (track ? d[track] : d);
  const summary = (d) => ({ solved: t(d).solved, lastOpened: t(d).lastOpened, savedCode: Object.keys(t(d).code).map(Number) });
  const view = (d, id) => ({ code: t(d).code[id] ?? null, notes: t(d).notes[id] ?? '', solvedAt: t(d).solved[id] ?? null });
  const save = async (id, patch) => view(await record({ type: 'save', track, id, patch }), id);
  return {
    progress: async () => summary(await loadStore()),
    setSolved: async (id, solved) => summary(await record({ type: 'solved', track, id, solved })),
    resetSolved: async (ids) => summary(await record({ type: 'reset', track, ids: ids ?? null })),
    getQuestion: async (id) => view(await loadStore(), id),
    saveQuestion: save,
    beacon: (id, patch) => {
      save(id, patch);
      return true;
    },
  };
};

const track = (base, key) => (IS_STATIC ? staticTrack(key) : serverTrack(base));

export const api = {
  ...track('/api', null),
  importLocal: (payload) => (IS_STATIC ? Promise.resolve({ imported: 0 }) : send('/api/import', 'POST', payload)),
};

export const dsaApi = track('/api/dsa', 'dsa');
export const rnApi = track('/api/rn', 'rn');
