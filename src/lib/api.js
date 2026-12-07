// Client-side wrappers for the Next.js API routes.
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

// `base` is '/api' for the React track and '/api/dsa' for the DSA track (same contract).
const track = (base) => ({
  progress: () => send(`${base}/progress`),
  setSolved: (id, solved) => send(`${base}/progress`, 'POST', { id, solved }),
  resetSolved: (ids) => send(`${base}/progress`, 'DELETE', ids ? { ids } : {}),
  getQuestion: (id) => send(`${base}/questions/${id}`),
  saveQuestion: (id, patch) => send(`${base}/questions/${id}`, 'PUT', patch),
  // Fire-and-forget save that survives the tab closing.
  beacon: (id, patch) =>
    navigator.sendBeacon?.(`${base}/questions/${id}`, new Blob([JSON.stringify(patch)], { type: 'application/json' })),
});

export const api = {
  ...track('/api'),
  importLocal: (payload) => send('/api/import', 'POST', payload),
};

export const dsaApi = track('/api/dsa');

export const rnApi = track('/api/rn');
