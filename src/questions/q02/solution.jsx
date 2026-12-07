import { useState } from 'react';

const FILTERS = {
  all: () => true,
  active: (t) => !t.done,
  completed: (t) => t.done,
};

export default function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn useState', done: true },
    { id: 2, text: 'Build a todo app', done: false },
  ]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  const addTodo = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return; // ignore empty input
    setTodos((prev) => [...prev, { id: Date.now(), text: value, done: false }]);
    setText('');
  };

  const toggleTodo = (id) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTodo = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

  const visible = todos.filter(FILTERS[filter]);
  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div className="todo">
      <h1>Todo List</h1>

      <form onSubmit={addTodo} className="add">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs to be done?" />
        <button type="submit">Add</button>
      </form>

      <div className="filters">
        {Object.keys(FILTERS).map((f) => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="empty">Nothing here 🎉</p>
      ) : (
        <ul>
          {visible.map((t) => (
            <li key={t.id} className={t.done ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id)} />
                <span>{t.text}</span>
              </label>
              <button className="delete" onClick={() => deleteTodo(t.id)} aria-label={`Delete ${t.text}`}>✕</button>
            </li>
          ))}
        </ul>
      )}

      <p className="footer">{remaining} item{remaining === 1 ? '' : 's'} left</p>
    </div>
  );
}
