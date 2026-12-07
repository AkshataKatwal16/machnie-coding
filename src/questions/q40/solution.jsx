import { useState, useRef } from 'react';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const initial = {
  todo: [{ id: 1, title: 'Design login page' }, { id: 2, title: 'Write API docs' }],
  doing: [{ id: 3, title: 'Build Kanban board' }],
  done: [{ id: 4, title: 'Set up project' }],
};

let nextId = 5;

/** Pure helper: move card `id` from column `from` to column `to` at `index`. */
function moveCard(board, id, from, to, index) {
  const card = board[from].find((c) => c.id === id);
  if (!card) return board;
  const source = board[from].filter((c) => c.id !== id);
  const target = from === to ? source : [...board[to]];
  // When reordering inside the same column, removing the card shifts later indexes
  const insertAt = Math.min(index ?? target.length, target.length);
  target.splice(insertAt, 0, card);
  return { ...board, [from]: from === to ? target : source, [to]: target };
}

export default function App() {
  const [board, setBoard] = useState(initial);
  const [drafts, setDrafts] = useState({ todo: '', doing: '', done: '' });
  const dragged = useRef(null); // { id, from }
  const [draggingId, setDraggingId] = useState(null);
  const [over, setOver] = useState(null); // { col, index }

  const onDragStart = (e, id, from) => {
    dragged.current = { id, from };
    setDraggingId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id)); // required by Firefox
  };

  const resetDrag = () => {
    dragged.current = null;
    setDraggingId(null);
    setOver(null);
  };

  const onDragOver = (e, col, index) => {
    e.preventDefault(); // allow drop
    e.stopPropagation();
    if (over?.col !== col || over?.index !== index) setOver({ col, index });
  };

  const onDrop = (e, col, index) => {
    e.preventDefault();
    e.stopPropagation();
    const d = dragged.current;
    if (d) {
      let target = index;
      // Adjust index when moving down within the same column
      if (d.from === col && target !== undefined) {
        const currentIndex = board[col].findIndex((c) => c.id === d.id);
        if (currentIndex === target) return resetDrag(); // dropped on itself
        if (currentIndex < target) target -= 1;
      }
      setBoard((b) => moveCard(b, d.id, d.from, col, target));
    }
    resetDrag();
  };

  const addCard = (e, col) => {
    e.preventDefault();
    const title = drafts[col].trim();
    if (!title) return;
    setBoard((b) => ({ ...b, [col]: [...b[col], { id: nextId++, title }] }));
    setDrafts((d) => ({ ...d, [col]: '' }));
  };

  const deleteCard = (col, id) =>
    setBoard((b) => ({ ...b, [col]: b[col].filter((c) => c.id !== id) }));

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <section
          key={col.id}
          className={`column ${over?.col === col.id ? 'over' : ''}`}
          onDragOver={(e) => onDragOver(e, col.id, undefined)}
          onDrop={(e) => onDrop(e, col.id, undefined)}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOver(null);
          }}
        >
          <header>
            <h3>{col.title}</h3>
            <span className="count">{board[col.id].length}</span>
          </header>

          {board[col.id].map((card, index) => (
            <div key={card.id}>
              {over?.col === col.id && over?.index === index && <div className="placeholder" />}
              <article
                className={`card ${draggingId === card.id ? 'dragging' : ''}`}
                draggable
                onDragStart={(e) => onDragStart(e, card.id, col.id)}
                onDragEnd={resetDrag}
                onDragOver={(e) => onDragOver(e, col.id, index)}
                onDrop={(e) => onDrop(e, col.id, index)}
              >
                <span>{card.title}</span>
                <button className="del" onClick={() => deleteCard(col.id, card.id)} aria-label="Delete">×</button>
              </article>
            </div>
          ))}

          {board[col.id].length === 0 && <p className="empty">Drop cards here</p>}

          <form onSubmit={(e) => addCard(e, col.id)} className="add">
            <input
              value={drafts[col.id]}
              onChange={(e) => setDrafts((d) => ({ ...d, [col.id]: e.target.value }))}
              placeholder="+ Add a card"
            />
          </form>
        </section>
      ))}
    </div>
  );
}
