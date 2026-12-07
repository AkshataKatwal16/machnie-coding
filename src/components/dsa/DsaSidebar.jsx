import { useMemo, useState } from 'react';
import { DSA_CATEGORIES, DSA_LEVELS } from '@/data/dsa';

export default function DsaSidebar({ questions, currentId, done, onNavigate, open, onClose, header }) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('all');
  const [status, setStatus] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter(
      (x) =>
        (level === 'all' || x.level === level) &&
        (status === 'all' || (status === 'done' ? done.has(x.id) : !done.has(x.id))) &&
        (!q || x.title.toLowerCase().includes(q) || String(x.id) === q || x.concepts.some((c) => c.toLowerCase().includes(q)))
    );
  }, [questions, query, level, status, done]);

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <button className="brand" onClick={() => onNavigate(null)}>
        <span className="logo logo-dsa">{'{ }'}</span>
        <span>
          <strong>DSA Practice</strong>
          <small>
            {done.size}/{questions.length} solved
          </small>
        </span>
      </button>
      {header}

      <div className="filters">
        <input
          type="search"
          placeholder="Search title, concept or #"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search DSA questions"
        />
        <div className="chips">
          {[{ key: 'all', label: 'All' }, ...DSA_LEVELS].map((l) => (
            <button key={l.key} className={`chip ${level === l.key ? 'active' : ''}`} onClick={() => setLevel(l.key)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="chips">
          {['all', 'todo', 'done'].map((s) => (
            <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              {s === 'all' ? 'Any status' : s === 'todo' ? 'To do' : 'Solved'}
            </button>
          ))}
        </div>
      </div>

      <nav className="qlist">
        {DSA_CATEGORIES.map((c) => {
          const items = filtered.filter((x) => x.category === c.key);
          if (!items.length) return null;
          return (
            <div key={c.key} className="qgroup">
              <div className="qgroup-title">
                {c.label} <span className="muted">({c.range})</span>
              </div>
              {items.map((x) => (
                <button
                  key={x.id}
                  className={`qitem ${x.id === currentId ? 'active' : ''} ${done.has(x.id) ? 'is-done' : ''}`}
                  onClick={() => {
                    onNavigate(x.id);
                    onClose?.();
                  }}
                >
                  <span className="qcheck">{done.has(x.id) ? '✓' : x.id}</span>
                  <span className="qtitle">{x.title}</span>
                  <span className={`qlevel lvl-${x.level}`} title={x.level}>
                    {x.level[0].toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          );
        })}
        {!filtered.length && <div className="muted pad">No questions match.</div>}
      </nav>
    </aside>
  );
}
