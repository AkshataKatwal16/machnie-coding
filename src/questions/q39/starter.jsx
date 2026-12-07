import { useState } from 'react';

const SIZE = 8;
const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#111827'];
const emptyGrid = () => Array(SIZE * SIZE).fill(null);

export default function App() {
  const [cells, setCells] = useState(emptyGrid);
  const [color, setColor] = useState(COLORS[0]);

  // TODO: keep a history (past / present / future) and add Undo, Redo, Clear

  const paint = (i) => {
    const next = [...cells];
    next[i] = color;
    setCells(next);
  };

  return (
    <div>
      <h1>Pixel pad</h1>
      <div>
        {COLORS.map((c) => (
          <button key={c} style={{ background: c, width: 28, height: 28 }} onClick={() => setColor(c)} />
        ))}
      </div>
      <div className="grid">
        {cells.map((c, i) => (
          <div key={i} className="cell" style={{ background: c || '#fff' }} onClick={() => paint(i)} />
        ))}
      </div>
    </div>
  );
}
