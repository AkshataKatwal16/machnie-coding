import { useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  // TODO: track which todo is being edited (editingId) and its draft text

  // TODO: addTodo, toggleTodo, deleteTodo, startEdit, saveEdit, cancelEdit

  return (
    <div className="todo">
      <h2>Todo App</h2>
      {/* TODO: input + Add button */}
      {/* TODO: list of todos with checkbox, text / edit input, Edit & Delete buttons */}
    </div>
  );
}
