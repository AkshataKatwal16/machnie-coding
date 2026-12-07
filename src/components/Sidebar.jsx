import { useMemo, useState } from 'react';
import { LEVELS } from '../data/questions.js';
import { useQuestions } from './QuestionsContext.js';

export default function Sidebar({
  currentId,
  done,
  onNavigate,
  open,
  onClose,
  header,
  levels = LEVELS,
  brand = 'React Machine Coding',
  logo = '⚛',
}) {
  const questions = useQuestions();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('all');
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [status, setStatus] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter(
      (x) =>
        (level === 'all' || x.level === level) &&
        (!priorityOnly || x.priority) &&
        (status === 'all' || (status === 'done' ? done.has(x.id) : !done.has(x.id))) &&
        (!q ||
          x.title.toLowerCase().includes(q) ||
          String(x.id) === q ||
          x.concepts.some((c) => c.toLowerCase().includes(q)))
    );
  }, [questions, query, level, priorityOnly, status, done]);

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <button className="brand" onClick={() => onNavigate(null)}>
        <span className="logo">{logo}</span>
        <span>
          <strong>{brand}</strong>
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
          aria-label="Search questions"
        />
        <div className="chips">
          {[{ key: 'all', label: 'All' }, ...levels].map((l) => (
            <button key={l.key} className={`chip ${level === l.key ? 'active' : ''}`} onClick={() => setLevel(l.key)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="chips">
          <button className={`chip ${priorityOnly ? 'active star' : ''}`} onClick={() => setPriorityOnly((p) => !p)}>
            ★ Priority
          </button>
          {['all', 'todo', 'done'].map((s) => (
            <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              {s === 'all' ? 'Any status' : s === 'todo' ? 'To do' : 'Solved'}
            </button>
          ))}
        </div>
      </div>

      <nav className="qlist">
        {levels.map((l) => {
          const items = filtered.filter((x) => x.level === l.key);
          if (!items.length) return null;
          return (
            <div key={l.key} className="qgroup">
              <div className="qgroup-title">
                {l.label} <span className="muted">({l.range})</span>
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
                  {x.priority && <span className="qstar" title="High priority">★</span>}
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
