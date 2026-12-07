import { useState, useEffect, useCallback } from 'react';

/**
 * useFetch – generic data fetching hook.
 * - aborts stale requests (url change / unmount)
 * - treats non-2xx as errors
 * - exposes refetch()
 */
function useFetch(url, options) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Serialise options so inline object literals don't retrigger the effect every render
  const optionsKey = JSON.stringify(options ?? {});

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { ...JSON.parse(optionsKey), signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err);
          setData(null);
        }
      })
      .finally(() => {
        // Only the latest (non-aborted) request may flip loading off
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [url, optionsKey, reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { data, loading, error, refetch };
}

const RESOURCES = ['posts', 'users', 'does-not-exist'];

export default function App() {
  const [resource, setResource] = useState('posts');
  const { data, loading, error, refetch } = useFetch(
    `https://jsonplaceholder.typicode.com/${resource}?_limit=5`
  );

  return (
    <div className="app">
      <h1>useFetch demo</h1>

      <div className="toolbar">
        {RESOURCES.map((r) => (
          <button
            key={r}
            className={r === resource ? 'active' : ''}
            onClick={() => setResource(r)}
          >
            /{r}
          </button>
        ))}
        <button onClick={refetch} disabled={loading}>↻ Refetch</button>
      </div>

      {loading && <p className="status">Loading…</p>}
      {error && <p className="status error">⚠ {error.message}</p>}

      {!loading && !error && Array.isArray(data) && (
        <ul className="list">
          {data.map((item) => (
            <li key={item.id}>
              <strong>#{item.id}</strong> {item.title ?? item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
