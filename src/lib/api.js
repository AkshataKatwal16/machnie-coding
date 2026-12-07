// Client-side wrappers for the Next.js API routes.
// On GitHub Pages (static build, no server) the same API is served from the browser's localStorage,
// seeded once from public/seed.json (a copy of data/user-data.json).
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

// ---------- Static mode: same data shape as data/user-data.json, kept in localStorage ----------
const STORE_KEY = 'rmcp:user-data';
const EMPTY_TRACK = () => ({ solved: {}, code: {}, notes: {}, lastOpened: null });
let storePromise = null;

const normalise = (d) => {
  const data = { ...EMPTY_TRACK(), ...d };
  data.dsa = { ...EMPTY_TRACK(), ...d?.dsa };
  data.rn = { ...EMPTY_TRACK(), ...d?.rn };
  return data;
};
const loadStore = () => {
  storePromise ??= (async () => {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) return normalise(JSON.parse(saved));
    // First visit in this browser: start from the progress committed to the repo.
    let seed = {};
    try {
      const res = await fetch(`${BASE_PATH}/seed.json`, { cache: 'no-store' });
      if (res.ok) seed = await res.json();
    } catch {
      /* no seed → start empty */
    }
    const data = normalise(seed);
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
    return data;
  })();
  return storePromise;
};
const update = async (mutate) => {
  const data = await loadStore();
  mutate(data);
  data.updatedAt = new Date().toISOString();
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
  return data;
};

/** The whole progress file (same format as data/user-data.json), for "Download progress". */
export const exportProgress = async () => (IS_STATIC ? loadStore() : send('/api/export'));

const staticTrack = (key) => {
  const t = (d) => (key ? d[key] : d);
  const summary = (d) => ({ solved: t(d).solved, lastOpened: t(d).lastOpened, savedCode: Object.keys(t(d).code).map(Number) });
  const view = (d, id) => ({ code: t(d).code[id] ?? null, notes: t(d).notes[id] ?? '', solvedAt: t(d).solved[id] ?? null });
  const save = async (id, patch) =>
    view(
      await update((d) => {
        const tr = t(d);
        if (patch.code === null) delete tr.code[id];
        else if (patch.code) tr.code[id] = { ...patch.code, savedAt: new Date().toISOString() };
        if (patch.notes !== undefined) {
          if (patch.notes) tr.notes[id] = patch.notes;
          else delete tr.notes[id];
        }
        if (patch.opened) tr.lastOpened = id;
      }),
      id
    );
  return {
    progress: async () => summary(await loadStore()),
    setSolved: async (id, solved) =>
      summary(
        await update((d) => {
          if (solved) t(d).solved[id] = t(d).solved[id] ?? new Date().toISOString();
          else delete t(d).solved[id];
        })
      ),
    resetSolved: async (ids) =>
      summary(
        await update((d) => {
          if (ids) ids.forEach((id) => delete t(d).solved[id]);
          else t(d).solved = {};
        })
      ),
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
