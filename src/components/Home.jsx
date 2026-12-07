import { LEVELS as DEFAULT_LEVELS, PRIORITY as DEFAULT_PRIORITY } from '../data/questions.js';
import { STEPS } from './PracticeTimer.jsx';
import { useQuestions } from './QuestionsContext.js';

export default function Home({
  done,
  toggle,
  reset,
  onNavigate,
  lastOpened,
  levels: LEVELS = DEFAULT_LEVELS,
  priority: PRIORITY = DEFAULT_PRIORITY,
  title = 'React JS Machine Coding Practice',
  intro = 'Code in the browser, see the output live, compare with a reference solution and track your progress.',
  trackName = 'React JS',
  hrefPrefix = '#/q/',
  note = null,
}) {
  const questions = useQuestions();
  const priorityDone = PRIORITY.filter((p) => done.has(p.id)).length;
  const last = lastOpened ? questions.find((q) => q.id === lastOpened) : null;
  const next = last ?? PRIORITY.find((p) => !done.has(p.id)) ?? questions.find((q) => !done.has(q.id));

  return (
    <div className="home">
      <header className="hero">
        <div>
          <h1>{title}</h1>
          <p className="muted">
            {questions.length} interview questions. {intro}
          </p>
          {note}
        </div>
        {next && (
          <button className="primary big" onClick={() => onNavigate(next.id)}>
            {last ? 'Continue where you left off' : done.size ? 'Next up' : 'Start'} → #{next.id} {next.label ?? next.title}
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
            <span style={{ width: `${(done.size / questions.length) * 100}%` }} />
          </div>
        </div>
        {LEVELS.map((l) => {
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
          <div className="card-head">
            <div>
              <h2>★ Most important questions to prepare first</h2>
              <p className="muted">High priority. Practise these first.</p>
            </div>
          </div>
          <div className="checklist-progress">
            <span>
              Your practice checklist · <strong>
                {priorityDone}/{PRIORITY.length} completed
              </strong>
            </span>
            <div className="bar">
              <span style={{ width: `${(priorityDone / PRIORITY.length) * 100}%` }} />
            </div>
          </div>
          <ul className="checklist">
            {PRIORITY.map((p) => (
              <li key={p.id} className={done.has(p.id) ? 'is-done' : ''}>
                <label>
                  <input type="checkbox" checked={done.has(p.id)} onChange={() => toggle(p.id)} />
                  <span>{p.label}</span>
                </label>
                <button className="ghost small" onClick={() => onNavigate(p.id)}>
                  Open #{p.id} →
                </button>
              </li>
            ))}
          </ul>
          <button
            className="danger small"
            disabled={!priorityDone}
            onClick={() => window.confirm(`Reset progress for the ${PRIORITY.length} priority questions?`) && reset(PRIORITY.map((p) => p.id))}
          >
            Reset progress
          </button>
        </section>

        <section className="card">
          <h2>How to practise for interviews</h2>
          <p className="muted">For each machine coding question, try to complete:</p>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <div className="step-head">
                  <strong>{s.title}</strong>
                  <span className="pill">
                    {s.title === 'Implement functionality' ? '15–20' : s.minutes} min
                  </span>
                </div>
                <div className="muted small-text">{s.tip}</div>
              </li>
            ))}
          </ol>
          <p className="muted small-text">
            Tip: open any question and press <strong>⏱ Start</strong> to run this flow as a timed interview.
          </p>
        </section>
      </div>

      {LEVELS.map((l, i) => (
        <section key={l.key} className="card">
          <h2>
            {i + 1}. {l.label} {trackName} machine coding questions
          </h2>
          <table className="qtable">
            <thead>
              <tr>
                <th>No.</th>
                <th>Question</th>
                <th>Concepts</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {questions
                .filter((q) => q.level === l.key)
                .map((q) => (
                  <tr key={q.id} onClick={() => onNavigate(q.id)} className={done.has(q.id) ? 'is-done' : ''}>
                    <td>{q.id}</td>
                    <td>
                      <a
                        href={`${hrefPrefix}${q.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(q.id);
                        }}
                      >
                        {q.title}
                      </a>
                      {q.priority && <span className="qstar"> ★</span>}
                    </td>
                    <td>
                      {q.concepts.map((c) => (
                        <span key={c} className="tag">
                          {c}
                        </span>
                      ))}
                    </td>
                    <td>{done.has(q.id) ? <span className="ok">✓ Solved</span> : <span className="muted">—</span>}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}

      {done.size > 0 && (
        <div className="center">
          <button
            className="danger small"
            onClick={() => window.confirm('Reset ALL solved progress? (Your saved code and notes are kept.)') && reset()}
          >
            Reset all progress
          </button>
        </div>
      )}
    </div>
  );
}
