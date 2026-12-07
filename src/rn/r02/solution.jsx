import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const INITIAL = [
  { id: '1', text: 'Practise FlatList', done: true },
  { id: '2', text: 'Build a todo app', done: false },
];

// Separate component so the draft is re-initialised every time editing starts
// (it mounts fresh), and typing doesn't touch the list until Save.
function EditRow({ item, onSave, onCancel }) {
  const [draft, setDraft] = useState(item.text);
  return (
    <View style={styles.item}>
      <TextInput
        style={[styles.input, styles.editInput]}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => onSave(item.id, draft)}
        autoFocus
      />
      <Pressable onPress={() => onSave(item.id, draft)} style={styles.action}>
        <Text style={styles.save}>Save</Text>
      </Pressable>
      <Pressable onPress={onCancel} style={styles.action}>
        <Text style={styles.muted}>Cancel</Text>
      </Pressable>
    </View>
  );
}

function TodoItem({ item, isEditing, onToggle, onDelete, onStartEdit, onSave, onCancel }) {
  if (isEditing) return <EditRow item={item} onSave={onSave} onCancel={onCancel} />;

  return (
    <View style={styles.item}>
      <Pressable
        onPress={() => onToggle(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.done }}
        style={[styles.checkbox, item.done && styles.checkboxDone]}
      >
        {item.done && <Text style={styles.check}>✓</Text>}
      </Pressable>
      <Text style={[styles.itemText, item.done && styles.doneText]} numberOfLines={2}>
        {item.text}
      </Text>
      <Pressable onPress={() => onStartEdit(item.id)} style={styles.action} accessibilityLabel="Edit todo">
        <Text>✏️</Text>
      </Pressable>
      <Pressable onPress={() => onDelete(item.id)} style={styles.action} accessibilityLabel="Delete todo">
        <Text>🗑️</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const [todos, setTodos] = useState(INITIAL);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const nextId = useRef(3); // unique ids even for duplicate text

  const trimmed = text.trim();

  const addTodo = () => {
    if (!trimmed) return;
    const id = String(nextId.current++);
    setTodos((prev) => [{ id, text: trimmed, done: false }, ...prev]);
    setText('');
  };

  const toggleTodo = (id) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const saveTodo = (id, newText) => {
    const value = newText.trim();
    // Empty edit = keep the original text.
    if (value) setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text: value } : t)));
    setEditingId(null);
  };

  const doneCount = todos.filter((t) => t.done).length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todos</Text>
      <Text style={styles.subtitle}>
        {doneCount} of {todos.length} done
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          onSubmitEditing={addTodo}
          placeholder="What needs doing?"
          returnKeyType="done"
        />
        <Pressable
          onPress={addTodo}
          disabled={!trimmed}
          accessibilityRole="button"
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed, !trimmed && styles.disabled]}
        >
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={todos.length === 0 && styles.emptyContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.muted}>Nothing to do. Add your first task above.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TodoItem
            item={item}
            isEditing={editingId === item.id}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onStartEdit={setEditingId}
            onSave={saveTodo}
            onCancel={() => setEditingId(null)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  subtitle: { color: '#6b7280', marginTop: 2, marginBottom: 16 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    fontSize: 15,
  },
  editInput: { paddingVertical: 6 },
  addBtn: { backgroundColor: '#4f46e5', borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '700' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
  },
  separator: { height: 8 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: '#4f46e5' },
  check: { color: '#fff', fontWeight: '800', fontSize: 14 },
  itemText: { flex: 1, fontSize: 15, color: '#111827' },
  doneText: { textDecorationLine: 'line-through', color: '#9ca3af' },
  action: { paddingHorizontal: 6, paddingVertical: 4 },
  save: { color: '#4f46e5', fontWeight: '700' },
  muted: { color: '#6b7280' },
  emptyContainer: { flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 8 },
  emptyEmoji: { fontSize: 40 },
});
