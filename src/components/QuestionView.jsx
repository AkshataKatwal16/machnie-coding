import { useCallback, useEffect, useRef, useState } from 'react';
import CodeEditor from './CodeEditor.jsx';
import ConsolePanel from './ConsolePanel.jsx';
import PracticeTimer from './PracticeTimer.jsx';
import Preview from '../runner/Preview.jsx';
import { load, save } from '../lib/storage.js';
import { api as reactApi } from '../lib/api.js';
import { RN_MODULES } from '../data/rn.js';
import { useQuestions } from './QuestionsContext.js';

const LEVEL_LABEL = { basic: 'Basic', intermediate: 'Intermediate', advanced: 'Advanced' };
const SAVE_LABEL = { saved: '✓ Saved', pending: '● Unsaved changes', saving: 'Saving…', error: '⚠ Save failed – retrying' };
let logId = 0;

/** Loads the user's saved code + notes from the server, then renders the workspace. */
export default function QuestionView(props) {
  const id = props.question.id;
  const api = props.client ?? reactApi;
  const [initial, setInitial] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let alive = true;
    api
      .getQuestion(id)
      .then((d) => alive && setInitial(d))
      .catch((e) => {
        if (!alive) return;
        setLoadError(e.message);
        setInitial({ code: null, notes: '' });
      });
    api.saveQuestion(id, { opened: true }).catch(() => {}); // remember "continue where you left off"
    return () => {
      alive = false;
    };
  }, [id, api]);

  if (!initial) return <div className="boot">Loading your saved code…</div>;
  return <Workspace {...props} initial={initial} loadError={loadError} />;
}

function Workspace({ question: q, done, solvedAt, toggle, onNavigate, initial, loadError, client, native = false }) {
  const api = client ?? reactApi;
  const questions = useQuestions();
  const fileName = native ? 'App.js' : 'App.jsx';
  const [js, setJs] = useState(initial.code?.js ?? q.starter);
  const [css, setCss] = useState(initial.code?.css ?? q.css);
  const [notes, setNotes] = useState(initial.notes ?? '');
  const [saveState, setSaveState] = useState(loadError ? 'error' : 'saved');
  const [tab, setTab] = useState('problem');
  const [source, setSource] = useState('mine'); // which code the preview shows
  const [revealed, setRevealed] = useState(false);
  const [autoRun, setAutoRun] = useState(() => load('autorun', true));
  const [runKey, setRunKey] = useState(0);
  const [runJs, setRunJs] = useState(js);
  const [logs, setLogs] = useState([]);
  const [consoleOpen, setConsoleOpen] = useState(() => load('consoleOpen', true));
  const [split, setSplit] = useState(() => load('split', 50));
  const bodyRef = useRef(null);

  const isDone = done.has(q.id);
  const idx = questions.findIndex((x) => x.id === q.id);
  const prev = questions[idx - 1];
  const next = questions[idx + 1];

  // ---------- Server persistence (Next.js API → data/user-data.json) ----------
  const latestRef = useRef({ js, css, notes });
  latestRef.current = { js, css, notes };
  // What the server currently has.
  const savedRef = useRef({ js: initial.code?.js ?? q.starter, css: initial.code?.css ?? q.css, notes: initial.notes ?? '' });
  const chainRef = useRef(Promise.resolve());

  const diff = useCallback(() => {
    const cur = latestRef.current;
    const srv = savedRef.current;
    const patch = {};
    if (cur.js !== srv.js || cur.css !== srv.css) {
      patch.code = cur.js === q.starter && cur.css === q.css ? null : { js: cur.js, css: cur.css };
    }
    if (cur.notes !== srv.notes) patch.notes = cur.notes;
    return Object.keys(patch).length ? { patch, snapshot: { ...cur } } : null;
  }, [q]);

  const flush = useCallback(() => {
    chainRef.current = chainRef.current.then(async () => {
      const change = diff();
      if (!change) return setSaveState('saved');
      setSaveState('saving');
      try {
        await api.saveQuestion(q.id, change.patch);
        if ('code' in change.patch) Object.assign(savedRef.current, { js: change.snapshot.js, css: change.snapshot.css });
        if ('notes' in change.patch) savedRef.current.notes = change.snapshot.notes;
        setSaveState(diff() ? 'pending' : 'saved');
      } catch {
        setSaveState('error');
      }
    });
    return chainRef.current;
  }, [diff, q.id]);

  // Debounced autosave whenever code or notes change.
  useEffect(() => {
    if (!diff()) return;
    setSaveState((s) => (s === 'error' ? s : 'pending'));
    const t = setTimeout(flush, 800);
    return () => clearTimeout(t);
  }, [js, css, notes, diff, flush]);

  // Retry every 5s after a failed save (e.g. dev server restarting).
  useEffect(() => {
    if (saveState !== 'error') return;
    const t = setTimeout(flush, 5000);
    return () => clearTimeout(t);
  }, [saveState, flush]);

  // Don't lose the last keystrokes when navigating away or closing the tab.
  useEffect(() => {
    const beacon = () => {
      const change = diff();
      if (change) api.beacon(q.id, change.patch);
    };
    window.addEventListener('beforeunload', beacon);
    return () => {
      window.removeEventListener('beforeunload', beacon);
      beacon();
    };
  }, [diff, q.id]);

  const toggleSolved = () => {
    toggle(q.id);
    flush();
  };

  useEffect(() => save('autorun', autoRun), [autoRun]);
  useEffect(() => save('consoleOpen', consoleOpen), [consoleOpen]);
  useEffect(() => save('split', split), [split]);

  const previewJs = source === 'solution' ? q.solution : runJs;

  const run = useCallback(() => {
    setLogs([]);
    setRunKey((k) => k + 1);
  }, []);

  // Keep the latest editor code for manual runs.
  const jsRef = useRef(js);
  jsRef.current = js;
  const runNow = useCallback(() => {
    setRunJs(jsRef.current);
    setSource('mine');
    run();
  }, [run]);

  // Auto-run on edit (debounced).
  useEffect(() => {
    if (!autoRun || js === runJs) return;
    const t = setTimeout(runNow, 800);
    return () => clearTimeout(t);
  }, [js, autoRun, runJs, runNow]);

  const onConsole = useCallback((level, args) => {
    if (level === 'clear') return setLogs([]);
    setLogs((prev) => {
      const last = prev[prev.length - 1];
      const text = args.join(' ');
      if (last && last.level === level && last.args.join(' ') === text) {
        return [...prev.slice(0, -1), { ...last, count: last.count + 1 }];
      }
      return [...prev.slice(-299), { id: ++logId, level, args, count: 1 }];
    });
  }, []);

  const resetCode = () => {
    if (!window.confirm(native ? 'Reset App.js to the starter code? Your changes will be lost.' : 'Reset App.jsx and styles.css to the starter code? Your changes will be lost.')) return;
    setJs(q.starter);
    setCss(q.css);
    setRunJs(q.starter);
    setSource('mine');
    run();
  };

  const copySolution = () => {
    if (!window.confirm(`Replace your ${fileName} with the reference solution?`)) return;
    setJs(q.solution);
    setRunJs(q.solution);
    setSource('mine');
    setTab('code');
    run();
  };

  const showSource = (s) => {
    setSource(s);
    run();
  };

  // Draggable splitter between editor and preview.
  const startDrag = (e) => {
    e.preventDefault();
    const rect = bodyRef.current.getBoundingClientRect();
    document.body.classList.add('dragging');
    const move = (ev) => {
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplit(Math.min(75, Math.max(25, pct)));
    };
    const up = () => {
      document.body.classList.remove('dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <div className="qview">
      <header className="qhead">
        <div className="qhead-title">
          <span className={`level lvl-${q.level}`}>{LEVEL_LABEL[q.level]}</span>
          <h1>
            {q.id}. {q.title}
            {q.priority && (
              <span className="qstar" title="High priority">
                {' '}
                ★
              </span>
            )}
          </h1>
          <div className="tags">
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
          <PracticeTimer resetKey={q.id} />
          <button
            className={isDone ? 'success' : 'primary'}
            onClick={toggleSolved}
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
              ['code', fileName],
              !native && ['css', 'styles.css'],
              ['solution', '💡 Solution'],
            ].filter(Boolean).map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
            <div className="tabs-spacer" />
            {(tab === 'code' || tab === 'css') && (
              <button className="ghost small" onClick={resetCode} title="Reset to starter code">
                ↺ Reset
              </button>
            )}
          </div>

          <div className="pane-body">
            {tab === 'problem' && (
              <div className="problem">
                {native && (
                  <p className="rn-note">
                    📱 Runs on <strong>react-native-web</strong> in the phone preview. Style with{' '}
                    <code>StyleSheet.create</code>. Available imports: {RN_MODULES.map((m, i) => (
                      <span key={m}>
                        {i ? ', ' : ''}
                        <code>{m}</code>
                      </span>
                    ))}
                    .
                  </p>
                )}
                <p className="lead">{q.description}</p>
                <h3>Requirements</h3>
                <ul className="reqs">
                  {q.requirements.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <h3>Edge cases to handle</h3>
                <ul>
                  {q.edgeCases.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <details className="hints">
                  <summary>Hints ({q.hints.length})</summary>
                  <ol>
                    {q.hints.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ol>
                </details>
                <h3>My notes</h3>
                <textarea
                  className="notes"
                  placeholder="Approach, mistakes to avoid, follow-up questions…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <button className="primary" onClick={() => setTab('code')}>
                  Start coding →
                </button>
              </div>
            )}
            {tab === 'code' && <CodeEditor value={js} onChange={setJs} onRun={runNow} />}
            {tab === 'css' && <CodeEditor value={css} onChange={setCss} language="css" onRun={runNow} />}
            {tab === 'solution' &&
              (revealed ? (
                <div className="solution">
                  <div className="solution-bar">
                    <button className="small" onClick={() => showSource('solution')}>
                      ▶ Preview solution
                    </button>
                    <button className="small ghost" onClick={copySolution}>
                      Copy into my editor
                    </button>
                  </div>
                  <CodeEditor value={q.solution} readOnly />
                </div>
              ) : (
                <div className="reveal">
                  <div className="reveal-icon">💡</div>
                  <h3>Try it yourself first</h3>
                  <p className="muted">Give it at least 20 minutes. Looking at the solution too early makes the practice less useful.</p>
                  <button className="primary" onClick={() => setRevealed(true)}>
                    Reveal solution
                  </button>
                </div>
              ))}
          </div>
        </section>

        <div className="splitter" onPointerDown={startDrag} role="separator" aria-orientation="vertical" />

        <section className="pane right">
          <div className="tabs">
            <div className="seg">
              <button className={source === 'mine' ? 'active' : ''} onClick={() => showSource('mine')}>
                My output
              </button>
              <button
                className={source === 'solution' ? 'active' : ''}
                onClick={() => (revealed ? showSource('solution') : (setTab('solution'), undefined))}
                title={revealed ? 'Preview the reference solution' : 'Reveal the solution first'}
              >
                Solution output
              </button>
            </div>
            <div className="tabs-spacer" />
            <label className="toggle small-text">
              <input type="checkbox" checked={autoRun} onChange={(e) => setAutoRun(e.target.checked)} /> Auto-run
            </label>
            <button className="primary small" onClick={runNow} title="Run (Ctrl+Enter / Ctrl+S)">
              ▶ Run
            </button>
          </div>
          <div className="preview-wrap">
            {source === 'solution' && <div className="preview-badge">Showing reference solution</div>}
            <Preview
              js={previewJs}
              css={source === 'solution' ? q.css : css}
              runKey={`${q.id}-${runKey}-${source}`}
              onConsole={onConsole}
              native={native}
            />
          </div>
          <ConsolePanel entries={logs} onClear={() => setLogs([])} open={consoleOpen} onToggle={() => setConsoleOpen((o) => !o)} />
        </section>
      </div>
    </div>
  );
}
