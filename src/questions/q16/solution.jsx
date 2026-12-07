import { useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn useState', done: true },
    { id: 2, text: 'Build a CRUD app', done: false },
  ]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');

  // CREATE
  const addTodo = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: value, done: false }]);
    setText('');
  };

  // UPDATE (toggle)
  const toggleTodo = (id) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  // DELETE
  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
  };

  // UPDATE (edit text) - only one todo can be edited at a time
  const startEdit = (todo) => {
    setEditingId(todo.id);
    setDraft(todo.text);
  };
  const cancelEdit = () => setEditingId(null);
  const saveEdit = () => {
    const value = draft.trim();
    if (!value) return; // don't allow saving an empty todo
    setTodos((prev) => prev.map((t) => (t.id === editingId ? { ...t, text: value } : t)));
    setEditingId(null);
  };

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div className="todo">
      <h2>Todo App</h2>
      <form onSubmit={addTodo} className="row">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" />
        <button type="submit" disabled={!text.trim()}>Add</button>
      </form>

      {todos.length === 0 ? (
        <p className="empty">Nothing to do 🎉</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <li key={todo.id} className={todo.done ? 'done' : ''}>
              <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(todo.id)} />
              {editingId === todo.id ? (
                <>
                  <input
                    autoFocus
                    className="grow"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit();
                      if (e.key === 'Escape') cancelEdit();
                    }}
                  />
                  <button onClick={saveEdit} disabled={!draft.trim()}>Save</button>
                  <button className="ghost" onClick={cancelEdit}>Cancel</button>
                </>
              ) : (
                <>
                  <span className="grow">{todo.text}</span>
                  <button className="ghost" onClick={() => startEdit(todo)}>Edit</button>
                  <button className="danger" onClick={() => deleteTodo(todo.id)}>Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="meta">{remaining} item{remaining !== 1 && 's'} left</p>
    </div>
  );
}
