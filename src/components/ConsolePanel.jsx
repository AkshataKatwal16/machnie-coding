import { useEffect, useRef } from 'react';

const ICON = { log: '›', info: 'ℹ', warn: '⚠', error: '✖' };

export default function ConsolePanel({ entries, onClear, open, onToggle }) {
  const bodyRef = useRef(null);
  const errors = entries.filter((e) => e.level === 'error').length;

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [entries, open]);

  return (
    <div className={`console ${open ? 'is-open' : ''}`}>
      <div className="console-bar">
        <button className="ghost" onClick={onToggle} aria-expanded={open}>
          {open ? '▾' : '▸'} Console
          {entries.length > 0 && <span className="pill">{entries.length}</span>}
          {errors > 0 && <span className="pill pill-error">{errors} error{errors > 1 ? 's' : ''}</span>}
        </button>
        <button className="ghost small" onClick={onClear} disabled={!entries.length}>
          Clear
        </button>
      </div>
      {open && (
        <div className="console-body" ref={bodyRef}>
          {entries.length === 0 ? (
            <div className="console-empty">console.log output appears here</div>
          ) : (
            entries.map((e) => (
              <div key={e.id} className={`console-line lvl-${e.level}`}>
                <span className="console-icon">{ICON[e.level] ?? '›'}</span>
                <pre>{e.args.join(' ')}</pre>
                {e.count > 1 && <span className="pill">{e.count}</span>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
