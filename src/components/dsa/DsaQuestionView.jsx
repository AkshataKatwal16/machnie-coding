import { useCallback, useEffect, useRef, useState } from 'react';
import CodeEditor from '../CodeEditor.jsx';
import ConsolePanel from '../ConsolePanel.jsx';
import PracticeTimer from '../PracticeTimer.jsx';
import TestResults from './TestResults.jsx';
import { useTestRunner } from './useTestRunner.js';
import { fmt, fmtArgs, richText } from './format.jsx';
import { load, save } from '@/lib/storage';
import { dsaApi } from '@/lib/api';
import { DSA_CATEGORIES, DSA_STEPS } from '@/data/dsa';

const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const SAVE_LABEL = { saved: '✓ Saved', pending: '● Unsaved changes', saving: 'Saving…', error: '⚠ Save failed, retrying' };
let logId = 0;

/** Loads the user's saved code + notes from the server, then renders the workspace. */
export default function DsaQuestionView(props) {
  const id = props.question.id;
  const [initial, setInitial] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let alive = true;
    dsaApi
      .getQuestion(id)
      .then((d) => alive && setInitial(d))
      .catch((e) => {
        if (!alive) return;
        setLoadError(e.message);
        setInitial({ code: null, notes: '' });
      });
    dsaApi.saveQuestion(id, { opened: true }).catch(() => {}); // "continue where you left off"
    return () => {
      alive = false;
    };
  }, [id]);

  if (!initial) return <div className="boot">Loading your saved code…</div>;
  return <Workspace {...props} initial={initial} loadError={loadError} />;
}

function Workspace({ question: q, questions, done, solvedAt, toggle, onNavigate, initial, loadError }) {
  const [js, setJs] = useState(initial.code?.js ?? q.starter);
  const [notes, setNotes] = useState(initial.notes ?? '');
  const [saveState, setSaveState] = useState(loadError ? 'error' : 'saved');
  const [tab, setTab] = useState('problem');
  const [revealed, setRevealed] = useState(false);
  const [source, setSource] = useState('mine'); // whose code the last run used
  const [logs, setLogs] = useState([]);
  const [consoleOpen, setConsoleOpen] = useState(() => load('dsaConsoleOpen', true));
  const [split, setSplit] = useState(() => load('split', 50));
  const bodyRef = useRef(null);

  const isDone = done.has(q.id);
  const idx = questions.findIndex((x) => x.id === q.id);
  const prev = questions[idx - 1];
  const next = questions[idx + 1];
  const category = DSA_CATEGORIES.find((c) => c.key === q.category);

  // ---------- Server persistence (Next.js API → data/user-data.json, under "dsa") ----------
  const latestRef = useRef({ js, notes });
  latestRef.current = { js, notes };
  const savedRef = useRef({ js: initial.code?.js ?? q.starter, notes: initial.notes ?? '' });
  const chainRef = useRef(Promise.resolve());

  const diff = useCallback(() => {
    const cur = latestRef.current;
    const srv = savedRef.current;
    const patch = {};
    if (cur.js !== srv.js) patch.code = cur.js === q.starter ? null : { js: cur.js };
    if (cur.notes !== srv.notes) patch.notes = cur.notes;
    return Object.keys(patch).length ? { patch, snapshot: { ...cur } } : null;
  }, [q]);

  const flush = useCallback(() => {
    chainRef.current = chainRef.current.then(async () => {
      const change = diff();
      if (!change) return setSaveState('saved');
      setSaveState('saving');
      try {
        await dsaApi.saveQuestion(q.id, change.patch);
        if ('code' in change.patch) savedRef.current.js = change.snapshot.js;
        if ('notes' in change.patch) savedRef.current.notes = change.snapshot.notes;
        setSaveState(diff() ? 'pending' : 'saved');
      } catch {
        setSaveState('error');
      }
    });
    return chainRef.current;
  }, [diff, q.id]);

  useEffect(() => {
    if (!diff()) return;
    setSaveState((s) => (s === 'error' ? s : 'pending'));
    const t = setTimeout(flush, 800);
    return () => clearTimeout(t);
  }, [js, notes, diff, flush]);

  useEffect(() => {
    if (saveState !== 'error') return;
    const t = setTimeout(flush, 5000);
    return () => clearTimeout(t);
  }, [saveState, flush]);

  useEffect(() => {
    const beacon = () => {
      const change = diff();
      if (change) dsaApi.beacon(q.id, change.patch);
    };
    window.addEventListener('beforeunload', beacon);
    return () => {
      window.removeEventListener('beforeunload', beacon);
      beacon();
    };
  }, [diff, q.id]);

  useEffect(() => save('dsaConsoleOpen', consoleOpen), [consoleOpen]);
  useEffect(() => save('split', split), [split]);

  // ---------- Running tests ----------
  const onConsole = useCallback((level, args) => {
    setLogs((prev) => {
      const last = prev[prev.length - 1];
      const text = args.join(' ');
      if (last && last.level === level && last.args.join(' ') === text) {
        return [...prev.slice(0, -1), { ...last, count: last.count + 1 }];
      }
      return [...prev.slice(-299), { id: ++logId, level, args, count: 1 }];
    });
  }, []);
  const runner = useTestRunner(q, onConsole);

  const jsRef = useRef(js);
  jsRef.current = js;
  const runMine = useCallback(
    async (mode) => {
      setLogs([]);
      setSource('mine');
      const result = await runner.run(jsRef.current, mode);
      // Passing every test on Submit marks the question as solved.
      if (mode === 'all' && result.status === 'done' && result.passed === result.total) {
        toggle(q.id, true);
        flush();
      }
    },
    [runner, toggle, q.id, flush]
  );
  const runExamples = useCallback(() => runMine('examples'), [runMine]);
  const submitAll = useCallback(() => runMine('all'), [runMine]);

  const runSolution = () => {
    setLogs([]);
    setSource('solution');
    runner.run(q.solution, 'all');
  };

  const resetCode = () => {
    if (!window.confirm('Reset solution.js to the starter code? Your changes will be lost.')) return;
    setJs(q.starter);
    runner.clear();
  };

  const copySolution = () => {
    if (!window.confirm('Replace your code with the reference solution?')) return;
    setJs(q.solution);
    setTab('code');
  };

  const startDrag = (e) => {
    e.preventDefault();
    const rect = bodyRef.current.getBoundingClientRect();
    document.body.classList.add('dragging');
    const move = (ev) => setSplit(Math.min(75, Math.max(25, ((ev.clientX - rect.left) / rect.width) * 100)));
    const up = () => {
      document.body.classList.remove('dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const related = (q.related ?? []).map((id) => questions.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="qview">
      <header className="qhead">
        <div className="qhead-title">
          <span className={`level lvl-${q.level}`}>{LEVEL_LABEL[q.level]}</span>
          <h1>
            {q.id}. {q.title}
          </h1>
          <div className="tags">
            {category && <span className="tag tag-cat">{category.label}</span>}
            {q.concepts.map((c) => (
              <span key={c} className="tag">
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="qhead-actions">
          <span className={`save-state ${saveState}`} title="Your code and notes are saved on the server (data/user-data.json)">
            {SAVE_LABEL[saveState]}
          </span>
          <PracticeTimer resetKey={`dsa-${q.id}`} steps={DSA_STEPS} />
          <button
            className={isDone ? 'success' : 'primary'}
            onClick={() => {
              toggle(q.id);
              flush();
            }}
            title={isDone && solvedAt ? `Solved on ${new Date(solvedAt).toLocaleString()}` : 'Mark as solved'}
          >
            {isDone ? '✓ Solved' : 'Mark as solved'}
          </button>
          <div className="nav-btns">
            <button className="ghost" disabled={!prev} onClick={() => onNavigate(prev.id)} title="Previous question">
              ←
            </button>
            <button className="ghost" disabled={!next} onClick={() => onNavigate(next.id)} title="Next question">
              →
            </button>
          </div>
        </div>
      </header>

      <div className="qbody" ref={bodyRef} style={{ '--split': `${split}%` }}>
        <section className="pane left">
          <div className="tabs" role="tablist">
            {[
              ['problem', '📄 Problem'],
              ['code', 'solution.js'],
              ['solution', '💡 Solution'],
            ].map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
            <div className="tabs-spacer" />
            {tab === 'code' && (
              <button className="ghost small" onClick={resetCode} title="Reset to starter code">
                ↺ Reset
              </button>
            )}
          </div>

          <div className="pane-body">
            {tab === 'problem' && (
              <div className="problem">
                <p className="lead">{richText(q.description)}</p>

                {q.examples.map((ex, i) => (
                  <div key={i} className="example">
                    <h4>Example {i + 1}</h4>
                    <pre>
                      <b>Input:</b> {fmtArgs(q.params, ex.args)}
                      {'\n'}
                      <b>Output:</b> {fmt(ex.expected)}
                      {ex.explanation && (
                        <>
                          {'\n'}
                          <b>Explanation:</b> {ex.explanation}
                        </>
                      )}
                    </pre>
                  </div>
                ))}

                <h3>Constraints</h3>
                <ul className="constraints">
                  {q.constraints.map((c) => (
                    <li key={c}>
                      <code>{c}</code>
                    </li>
                  ))}
                </ul>

                {related.length > 0 && (
                  <p className="muted small-text">
                    Related:{' '}
                    {related.map((r, i) => (
                      <span key={r.id}>
                        {i > 0 && ', '}
                        <a
                          href={`#/dsa/${r.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(r.id);
                          }}
                        >
                          #{r.id} {r.title}
                        </a>
                      </span>
                    ))}
                  </p>
                )}

                <details className="hints">
                  <summary>Hints ({q.hints.length})</summary>
                  <ol>
                    {q.hints.map((h) => (
                      <li key={h}>{richText(h)}</li>
                    ))}
                  </ol>
                </details>

                <h3>My notes</h3>
                <textarea
                  className="notes"
                  placeholder="Approach, complexity, mistakes to avoid…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <button className="primary" onClick={() => setTab('code')}>
                  Start coding →
                </button>
              </div>
            )}

            {tab === 'code' && <CodeEditor value={js} onChange={setJs} language="js" onRun={runExamples} onSubmit={submitAll} />}

            {tab === 'solution' &&
              (revealed ? (
                <div className="solution">
                  <div className="approach">
                    <p>{richText(q.approach)}</p>
                    <div className="complexity">
                      <span className="pill">Time {q.complexity.time}</span>
                      <span className="pill">Space {q.complexity.space}</span>
                    </div>
                  </div>
                  <div className="solution-bar">
                    <button className="small" onClick={runSolution}>
                      ▶ Run solution on all tests
                    </button>
                    <button className="small ghost" onClick={copySolution}>
                      Copy into my editor
                    </button>
                  </div>
                  <CodeEditor value={q.solution} language="js" readOnly />
                </div>
              ) : (
                <div className="reveal">
                  <div className="reveal-icon">💡</div>
                  <h3>Try it yourself first</h3>
                  <p className="muted">Spend at least 20 minutes on it. Struggling with a problem is how the patterns stick.</p>
                  <button className="primary" onClick={() => setRevealed(true)}>
                    Reveal solution
                  </button>
                </div>
              ))}
          </div>
        </section>

        <div className="splitter" onPointerDown={startDrag} role="separator" aria-orientation="vertical" />

        <section className="pane right">
          <TestResults question={q} runner={runner} onRun={runExamples} onSubmit={submitAll} source={source} />
          <ConsolePanel entries={logs} onClear={() => setLogs([])} open={consoleOpen} onToggle={() => setConsoleOpen((o) => !o)} />
        </section>
      </div>
    </div>
  );
}
