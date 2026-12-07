import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

// TODO: function useDebounce(value, delay) { ... }

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  // TODO: loading, error; const debounced = useDebounce(query, 400)

  useEffect(() => {
    // TODO: if debounced.trim().length < 2 -> clear results and stop
    // TODO: fetch `https://dummyjson.com/products/search?q=${encodeURIComponent(term)}`
    // TODO: abort the previous request in the cleanup
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search products</Text>
      <TextInput style={styles.input} value={query} onChangeText={setQuery} placeholder="Search…" />
      {/* TODO: spinner, hint, empty and error states */}
      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff' },
  row: { paddingVertical: 12 },
});
