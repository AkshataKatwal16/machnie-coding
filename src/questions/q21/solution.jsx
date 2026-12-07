import { useEffect, useState } from 'react';

const URL = 'https://jsonplaceholder.typicode.com/users';

export default function App() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'success'
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // bump to refetch

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    fetch(URL, { signal: controller.signal })
      .then((res) => {
        // fetch only rejects on network errors, so check the HTTP status ourselves
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setUsers(data);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // unmounted - ignore
        setError(err.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [reloadKey]);

  if (status === 'loading') return <p className="muted">Loading users…</p>;

  if (status === 'error')
    return (
      <div className="error">
        <p>Could not load users: {error}</p>
        <button onClick={() => setReloadKey((k) => k + 1)}>Retry</button>
      </div>
    );

  if (users.length === 0) return <p className="muted">No users found.</p>;

  return (
    <div>
      <h2>Users ({users.length})</h2>
      <div className="grid">
        {users.map((u) => (
          <article key={u.id} className="card">
            <div className="avatar">{u.name[0]}</div>
            <h3>{u.name}</h3>
            <a href={`mailto:${u.email}`}>{u.email}</a>
            <p>🏢 {u.company.name}</p>
            <p>📍 {u.address.city}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
