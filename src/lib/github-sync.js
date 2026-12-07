// Saving on the GitHub Pages site (no server there).
//
// Every change is:
//   1. applied to a copy of the progress in localStorage, so the UI updates at once, and
//   2. added to a queue of pending changes in localStorage, and
//   3. written into data/user-data.json in the GitHub repo (one commit) when you click "Save to GitHub".
// The queue is only cleared after GitHub has accepted the commit, so unsaved changes survive a refresh
// or closing the tab, and can still be saved later.
//
// Changes are re-applied on top of the newest file in the repo, so progress saved elsewhere
// (another browser, or `npm run dev` + git push) is merged, not overwritten.

const REPO = process.env.NEXT_PUBLIC_GH_REPO || 'AkshataKatwal16/machnie-coding';
const BRANCH = process.env.NEXT_PUBLIC_GH_BRANCH || 'main';
const FILE = 'data/user-data.json';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

const CACHE_KEY = 'rmcp:user-data';
const QUEUE_KEY = 'rmcp:pending-changes';
const TOKEN_KEY = 'rmcp:github-token';
const LAST_SYNC_KEY = 'rmcp:last-sync';

const EMPTY_TRACK = () => ({ solved: {}, code: {}, notes: {}, lastOpened: null });
export const normalise = (d) => {
  const data = { ...EMPTY_TRACK(), ...d };
  data.dsa = { ...EMPTY_TRACK(), ...d?.dsa };
  data.rn = { ...EMPTY_TRACK(), ...d?.rn };
  return data;
};

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};
const writeJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// ---------- changes ----------
// { type: 'solved', track, id, solved, at } | { type: 'reset', track, ids } | { type: 'save', track, id, patch, at }
const trackOf = (data, track) => (track ? data[track] : data);
export function applyChange(data, c) {
  const t = trackOf(data, c.track);
  if (c.type === 'solved') {
    if (c.solved) t.solved[c.id] = t.solved[c.id] ?? c.at;
    else delete t.solved[c.id];
  } else if (c.type === 'reset') {
    if (c.ids) c.ids.forEach((id) => delete t.solved[id]);
    else t.solved = {};
  } else if (c.type === 'save') {
    const p = c.patch;
    if (p.code === null) delete t.code[c.id];
    else if (p.code) t.code[c.id] = { ...p.code, savedAt: c.at };
    if (p.notes !== undefined) {
      if (p.notes) t.notes[c.id] = p.notes;
      else delete t.notes[c.id];
    }
    if (p.opened) t.lastOpened = c.id;
  }
  data.updatedAt = c.at ?? data.updatedAt;
  return data;
}
const applyAll = (data, changes) => changes.reduce(applyChange, normalise(structuredClone(data)));

// ---------- base64 (UTF-8 safe) ----------
const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (ch) => ch.charCodeAt(0)));

// ---------- status (shown in the sidebar) ----------
let status = { state: 'idle', message: '', lastSync: null, pending: 0, connected: false };
const listeners = new Set();
const setStatus = (patch) => {
  status = { ...status, ...patch, pending: readJson(QUEUE_KEY, []).length, connected: !!getToken() };
  listeners.forEach((l) => l(status));
};
export const getStatus = () => status;
export const subscribe = (fn) => {
  listeners.add(fn);
  fn(status);
  return () => listeners.delete(fn);
};

// ---------- GitHub API ----------
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};
const gh = async (path, options = {}, token = getToken()) => {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...options,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `GitHub request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return body;
};
const fetchRemote = async () => {
  try {
    const file = await gh(`/contents/${FILE}?ref=${BRANCH}`);
    return { data: normalise(JSON.parse(fromBase64(file.content))), sha: file.sha };
  } catch (e) {
    if (e.status === 404) return { data: normalise({}), sha: null }; // file not created yet
    throw e;
  }
};

/** Save a GitHub token after checking that it can write to the repo. */
export async function connect(token) {
  const repo = await gh('', {}, token.trim());
  if (!repo.permissions?.push) throw new Error(`This token can't write to ${REPO}. Give it "Contents: Read and write" access.`);
  localStorage.setItem(TOKEN_KEY, token.trim());
  setStatus({ state: 'idle', message: '' });
  await load(true);
}
export function disconnect() {
  localStorage.removeItem(TOKEN_KEY);
  setStatus({ state: 'idle', message: 'Not connected: saved in this browser only' });
}

// ---------- load + sync ----------
let cache = null;
let loading = null;

/** The progress to show: the newest file from GitHub (or this browser's copy) + changes not yet sent. */
export function load(force = false) {
  if (loading && !force) return loading;
  loading = (async () => {
    const queue = readJson(QUEUE_KEY, []);
    let base = null;
    if (getToken()) {
      try {
        base = (await fetchRemote()).data;
      } catch (e) {
        setStatus({ state: 'error', message: `Could not read from GitHub: ${e.message}` });
      }
    }
    if (!base) {
      // No token (or GitHub unreachable): newest public copy of the file, then this browser's copy, then the build seed.
      base = readJson(CACHE_KEY, null);
      if (!base) {
        for (const url of [`https://raw.githubusercontent.com/${REPO}/${BRANCH}/${FILE}`, `${BASE_PATH}/seed.json`]) {
          try {
            const res = await fetch(url, { cache: 'no-store' });
            if (res.ok) {
              base = await res.json();
              break;
            }
          } catch {
            /* try the next source */
          }
        }
      }
    }
    cache = applyAll(base ?? {}, queue);
    writeJson(CACHE_KEY, cache);
    setStatus({
      lastSync: readJson(LAST_SYNC_KEY, null),
      ...(getToken() ? {} : { message: 'Not connected: saved in this browser only' }),
    });
    return cache;
  })();
  return loading;
}

/** Apply a change now (UI + localStorage) and queue it for GitHub. */
export async function record(change) {
  await load();
  const c = { ...change, at: new Date().toISOString() };
  const queue = readJson(QUEUE_KEY, []);
  const last = queue[queue.length - 1];
  // Autosave fires while typing: fold edits of the same question into one change.
  if (c.type === 'save' && last?.type === 'save' && last.track === c.track && last.id === c.id) {
    const patch = { ...last.patch, ...c.patch };
    if (last.patch.opened || c.patch.opened) patch.opened = true;
    queue[queue.length - 1] = { ...c, patch };
  } else queue.push(c);
  writeJson(QUEUE_KEY, queue);
  applyChange(cache, c);
  writeJson(CACHE_KEY, cache);
  setStatus({ state: 'idle' });
  return cache;
}

let running = null;

/** Commit all pending changes to data/user-data.json. Retries when the file changed meanwhile. */
export function sync() {
  if (running) return running.then(() => sync());
  running = (async () => {
    const sent = readJson(QUEUE_KEY, []);
    if (!sent.length || !getToken()) return setStatus({ state: 'idle' });
    setStatus({ state: 'syncing', message: '' });
    try {
      for (let attempt = 0; ; attempt++) {
        const { data, sha } = await fetchRemote();
        const next = applyAll(data, sent);
        try {
          await gh(`/contents/${FILE}`, {
            method: 'PUT',
            body: JSON.stringify({
              message: `Save progress (${sent.length} change${sent.length === 1 ? '' : 's'})`,
              content: toBase64(JSON.stringify(next, null, 2) + '\n'),
              branch: BRANCH,
              ...(sha ? { sha } : {}),
            }),
          });
        } catch (e) {
          // 409/422: someone else committed the file since we read it → read again and re-apply.
          if ((e.status === 409 || e.status === 422) && attempt < 3) continue;
          throw e;
        }
        // Drop only the changes we sent; anything recorded meanwhile stays queued.
        const remaining = readJson(QUEUE_KEY, []).slice(sent.length);
        writeJson(QUEUE_KEY, remaining);
        cache = applyAll(next, remaining);
        writeJson(CACHE_KEY, cache);
        const lastSync = new Date().toISOString();
        writeJson(LAST_SYNC_KEY, lastSync);
        setStatus({ state: 'synced', lastSync, message: '' });
        return;
      }
    } catch (e) {
      const message = e.status === 401 ? 'GitHub token is invalid or expired. Connect again.' : `Save failed: ${e.message}. Your changes are kept, try again.`;
      setStatus({ state: 'error', message });
    }
  })().finally(() => {
    running = null;
  });
  return running;
}

// Remind before closing the tab when there are changes not saved to GitHub (they are kept in this browser anyway).
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', (e) => {
    if (getToken() && readJson(QUEUE_KEY, []).length) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}
