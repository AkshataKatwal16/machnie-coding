import { useEffect, useMemo, useState } from 'react';

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [gender, setGender] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch('https://dummyjson.com/users?limit=100', { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = await res.json();
        setUsers(data.users);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  // Derived state - never store the filtered list separately
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const name = `${u.firstName} ${u.lastName}`.toLowerCase();
      const matchesQuery = !q || name.includes(q) || u.email.toLowerCase().includes(q);
      const matchesGender = gender === 'all' || u.gender === gender;
      return matchesQuery && matchesGender;
    });
  }, [users, query, gender]);

  if (loading) return <p>Loading users…</p>;
  if (error) return <p className="error">⚠️ {error}</p>;

  return (
    <div className="users">
      <h2>Search & Filter Users</h2>
      <div className="controls">
        <input placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="all">All</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <p className="count">{filtered.length} of {users.length} users</p>
      {filtered.length === 0 ? (
        <p className="empty">No users found</p>
      ) : (
        <ul>
          {filtered.map((u) => (
            <li key={u.id}>
              <img src={u.image} alt="" />
              <div>
                <strong>{u.firstName} {u.lastName}</strong>
                <small>{u.email} · {u.gender}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
