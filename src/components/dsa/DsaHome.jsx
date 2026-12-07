import { DSA_CATEGORIES, DSA_LEVELS, DSA_STEPS } from '@/data/dsa';

const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function DsaHome({ questions, done, reset, onNavigate, lastOpened }) {
  const last = lastOpened ? questions.find((q) => q.id === lastOpened) : null;
  const next = last ?? questions.find((q) => !done.has(q.id));
  const total = DSA_STEPS.reduce((s, x) => s + x.minutes, 0);

  return (
    <div className="home">
      <header className="hero">
        <div>
          <h1>DSA Interview Practice</h1>
          <p className="muted">
            {questions.length} coding questions in {DSA_CATEGORIES.length} patterns. Write a JavaScript function, run it against
            test cases, and compare it with a reference solution.
          </p>
        </div>
        {next && (
          <button className="primary big" onClick={() => onNavigate(next.id)}>
            {last ? 'Continue where you left off' : done.size ? 'Next up' : 'Start'} → #{next.id} {next.title}
          </button>
        )}
      </header>

      <section className="stats">
        <div className="stat">
          <div className="stat-num">
            {done.size}
            <span>/{questions.length}</span>
          </div>
          <div className="muted">Total solved</div>
          <div className="bar">
            <span style={{ width: `${questions.length ? (done.size / questions.length) * 100 : 0}%` }} />
          </div>
        </div>
        {DSA_LEVELS.map((l) => {
          const list = questions.filter((q) => q.level === l.key);
          const n = list.filter((q) => done.has(q.id)).length;
          return (
            <div key={l.key} className={`stat lvl-${l.key}`}>
              <div className="stat-num">
                {n}
                <span>/{list.length}</span>
              </div>
              <div className="muted">{l.label}</div>
              <div className="bar">
                <span style={{ width: `${list.length ? (n / list.length) * 100 : 0}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <div className="home-grid">
        <section className="card">
          <h2>Progress by pattern</h2>
          <ul className="cat-progress">
            {DSA_CATEGORIES.map((c) => {
              const list = questions.filter((q) => q.category === c.key);
              const n = list.filter((q) => done.has(q.id)).length;
              return (
                <li key={c.key}>
                  {/* Scroll instead of a #hash link: the hash is used for routing. */}
                  <button className="linklike" onClick={() => document.getElementById(`cat-${c.key}`)?.scrollIntoView({ behavior: 'smooth' })}>
                    {c.label}
                  </button>
                  <span className="muted small-text">
                    {n}/{list.length}
                  </span>
                  <div className="bar">
                    <span style={{ width: `${list.length ? (n / list.length) * 100 : 0}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <h2>How to practise for interviews</h2>
          <p className="muted">For each problem, work through these steps ({total} min):</p>
          <ol className="steps">
            {DSA_STEPS.map((s) => (
              <li key={s.title}>
                <div className="step-head">
                  <strong>{s.title}</strong>
                  <span className="pill">{s.minutes} min</span>
                </div>
                <div className="muted small-text">{s.tip}</div>
              </li>
            ))}
          </ol>
          <p className="muted small-text">
            Shortcuts in the editor: <strong>Ctrl+Enter</strong> runs the examples, <strong>Ctrl+Shift+Enter</strong> submits all
            tests. Passing every test marks the question as solved.
          </p>
        </section>
      </div>

      {DSA_CATEGORIES.map((c, i) => {
        const list = questions.filter((q) => q.category === c.key);
        if (!list.length) return null;
        return (
          <section key={c.key} className="card" id={`cat-${c.key}`}>
            <h2>
              {i + 1}. {c.label} <span className="muted small-text">({list.length} questions)</span>
            </h2>
            <table className="qtable">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Problem</th>
                  <th>Level</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((q) => (
                  <tr key={q.id} onClick={() => onNavigate(q.id)} className={done.has(q.id) ? 'is-done' : ''}>
                    <td>{q.id}</td>
                    <td>
                      <a
                        href={`#/dsa/${q.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(q.id);
                        }}
                      >
                        {q.title}
                      </a>
                    </td>
                    <td>
                      <span className={`level lvl-${q.level}`}>{LEVEL_LABEL[q.level]}</span>
                    </td>
                    <td>{done.has(q.id) ? <span className="ok">✓ Solved</span> : <span className="muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}

      {done.size > 0 && (
        <div className="center">
          <button
            className="danger small"
            onClick={() => window.confirm('Reset ALL solved DSA progress? (Your saved code and notes are kept.)') && reset()}
          >
            Reset DSA progress
          </button>
        </div>
      )}
    </div>
  );
}
