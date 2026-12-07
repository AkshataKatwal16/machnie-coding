import { useState } from 'react';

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

export default function App() {
  const [board, setBoard] = useState(initial);

  // TODO: onDragStart / onDragOver / onDrop to move cards between and within columns
  // TODO: add + delete cards

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <div key={col.id} className="column">
          <h3>{col.title}</h3>
          {board[col.id].map((card) => (
            <div key={card.id} className="card">{card.title}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
