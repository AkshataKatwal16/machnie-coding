import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function App() {
  // TODO: todos state: [{ id, text, done }]
  const [text, setText] = useState('');

  // TODO: addTodo (trim, ignore empty), toggleTodo(id), deleteTodo(id), editTodo(id, newText)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todos</Text>

      <View style={styles.inputRow}>
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="What needs doing?" />
        {/* TODO: Add button (disabled when the trimmed text is empty) */}
      </View>

      {/* TODO: FlatList of todos with toggle / edit / delete, plus an empty state */}
      <FlatList data={[]} keyExtractor={(item) => item.id} renderItem={() => null} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff' },
});
