import { useEffect, useRef, useState } from 'react';

export const STEPS = [
  { title: 'Understand requirements', minutes: 2, tip: 'Restate the problem, ask clarifying questions, list inputs/outputs.' },
  { title: 'Write component structure', minutes: 3, tip: 'Sketch components, state shape and props before typing logic.' },
  { title: 'Implement functionality', minutes: 20, tip: 'Get the happy path working first, then iterate. 15–20 minutes.' },
  { title: 'Handle edge cases', minutes: 5, tip: 'Empty states, invalid input, loading/error, rapid clicks, cleanup.' },
  { title: 'Explain your code', minutes: 3, tip: 'Walk through decisions, trade-offs and what you would improve.' },
];

const fmt = (sec) => {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** Interview-mode timer that walks through the practice phases (React: 5 phases, 33 min total). */
export default function PracticeTimer({ resetKey, steps = STEPS }) {
  const TOTAL = steps.reduce((s, x) => s + x.minutes * 60, 0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const startRef = useRef(0);

  useEffect(() => {
    setElapsed(0);
    setRunning(false);
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - elapsed * 1000;
    const id = setInterval(() => {
      const next = (Date.now() - startRef.current) / 1000;
      setElapsed(next);
      if (next >= TOTAL) setRunning(false);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  let acc = 0;
  let current = steps.length - 1;
  const bounds = steps.map((s, i) => {
    const start = acc;
    acc += s.minutes * 60;
    if (elapsed >= start && elapsed < acc && current === steps.length - 1) current = i;
    return { start, end: acc };
  });
  const finished = elapsed >= TOTAL;
  const phaseLeft = bounds[current].end - elapsed;
  const started = elapsed > 0;

  return (
    <div className={`timer ${running ? 'is-running' : ''} ${finished ? 'is-done' : ''}`}>
      <button className="timer-main ghost" onClick={() => setExpanded((x) => !x)} title="Interview practice timer">
        <span className="timer-clock">⏱ {finished ? "Time's up" : fmt(started ? phaseLeft : steps[0].minutes * 60)}</span>
        <span className="timer-phase">
          {started ? `${current + 1}/${steps.length} · ${steps[current].title}` : `Interview mode · ${TOTAL / 60} min`}
        </span>
      </button>
      <button className="small" onClick={() => setRunning((r) => !r)} disabled={finished}>
        {running ? 'Pause' : started ? 'Resume' : 'Start'}
      </button>
      {started && (
        <button
          className="small ghost"
          onClick={() => {
            setRunning(false);
            setElapsed(0);
          }}
        >
          Reset
        </button>
      )}
      {expanded && (
        <div className="timer-pop" role="dialog">
          <div className="timer-total">
            Total {fmt(elapsed)} / {fmt(TOTAL)}
            <div className="bar">
              <span style={{ width: `${Math.min(100, (elapsed / TOTAL) * 100)}%` }} />
            </div>
          </div>
          <ol>
            {steps.map((s, i) => {
              const state = finished || elapsed >= bounds[i].end ? 'done' : i === current && started ? 'active' : '';
              return (
                <li key={s.title} className={state}>
                  <div>
                    <strong>{s.title}</strong> <span className="muted">· {s.minutes} min</span>
                  </div>
                  <div className="muted small-text">{s.tip}</div>
                  {i === current && started && !finished && (
                    <button
                      className="small ghost"
                      onClick={() => {
                        setElapsed(bounds[i].end);
                        startRef.current = Date.now() - bounds[i].end * 1000;
                      }}
                    >
                      Skip to next phase →
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
