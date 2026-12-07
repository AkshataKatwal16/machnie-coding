import { useReducer, useState, useEffect } from 'react';

const SIZE = 8;
const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#111827', null];
const MAX_HISTORY = 100;
const emptyGrid = () => Array(SIZE * SIZE).fill(null);

/* ---------- generic undo/redo reducer ---------- */
function historyReducer(state, action) {
  const { past, present, future } = state;
  switch (action.type) {
    case 'SET': {
      if (action.value === present) return state; // no-op change → no history entry
      return {
        past: [...past, present].slice(-MAX_HISTORY),
        present: action.value,
        future: [], // a new change invalidates the redo stack
      };
    }
    case 'UNDO': {
      if (!past.length) return state;
      return {
        past: past.slice(0, -1),
        present: past[past.length - 1],
        future: [present, ...future],
      };
    }
    case 'REDO': {
      if (!future.length) return state;
      return {
        past: [...past, present],
        present: future[0],
        future: future.slice(1),
      };
    }
    default:
      return state;
  }
}

function useHistory(initial) {
  const [state, dispatch] = useReducer(historyReducer, undefined, () => ({
    past: [],
    present: typeof initial === 'function' ? initial() : initial,
    future: [],
  }));
  return {
    value: state.present,
    set: (value) => dispatch({ type: 'SET', value }),
    undo: () => dispatch({ type: 'UNDO' }),
    redo: () => dispatch({ type: 'REDO' }),
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    pastCount: state.past.length,
    futureCount: state.future.length,
  };
}

/* ---------- demo ---------- */
export default function App() {
  const history = useHistory(emptyGrid);
  const { value: cells, set, undo, redo, canUndo, canRedo } = history;
  const [color, setColor] = useState(COLORS[0]);

  const paint = (i) => {
    if (cells[i] === color) return; // nothing changes → don't record
    const next = [...cells];
    next[i] = color;
    set(next);
  };

  const clear = () => {
    if (cells.every((c) => c === null)) return;
    set(emptyGrid());
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((key === 'z' && e.shiftKey) || key === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="app">
      <h1>Pixel pad</h1>

      <div className="palette">
        {COLORS.map((c) => (
          <button
            key={c ?? 'eraser'}
            title={c ?? 'Eraser'}
            className={`swatch ${c === color ? 'selected' : ''}`}
            style={{ background: c ?? '#fff' }}
            onClick={() => setColor(c)}
          >
            {c === null ? '⌫' : ''}
          </button>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}>
        {cells.map((c, i) => (
          <div key={i} className="cell" style={{ background: c ?? '#fff' }} onClick={() => paint(i)} />
        ))}
      </div>

      <div className="actions">
        <button onClick={undo} disabled={!canUndo}>↶ Undo ({history.pastCount})</button>
        <button onClick={redo} disabled={!canRedo}>Redo ({history.futureCount}) ↷</button>
        <button onClick={clear}>Clear</button>
      </div>
      <p className="muted">Shortcuts: Ctrl/⌘+Z to undo, Ctrl/⌘+Shift+Z or Ctrl+Y to redo.</p>
    </div>
  );
}
