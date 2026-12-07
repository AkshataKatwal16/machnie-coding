import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const MIN_CHARS = 2;
const DELAY = 400;

// Returns `value` only after it has stopped changing for `delay` ms.
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // every keystroke (and unmount) cancels the pending update
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(''); // the term the current results belong to

  const debounced = useDebounce(query, DELAY);
  const term = debounced.trim();

  useEffect(() => {
    if (term.length < MIN_CHARS) {
      setResults([]);
      setSearched('');
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(term)}&select=title,brand,category,price`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        setResults(data.products ?? []);
        setSearched(term);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name === 'AbortError') return; // a newer search replaced this one
        setError(e.message || 'Search failed');
        setLoading(false);
      });

    // A newer term (or unmount) aborts this request, so stale results can never arrive.
    return () => controller.abort();
  }, [term]);

  const typing = query.trim() !== term && query.trim().length >= MIN_CHARS;
  const busy = loading || typing;

  let status = null;
  if (query.trim().length > 0 && query.trim().length < MIN_CHARS) {
    status = <Text style={styles.hint}>Type at least {MIN_CHARS} characters</Text>;
  } else if (error) {
    status = <Text style={styles.error}>{error}</Text>;
  } else if (!busy && searched && results.length === 0) {
    status = <Text style={styles.hint}>No results for “{searched}”</Text>;
  } else if (!busy && searched) {
    status = <Text style={styles.count}>{results.length} result{results.length === 1 ? '' : 's'}</Text>;
  } else if (!query) {
    status = <Text style={styles.hint}>Try “phone”, “laptop” or “mascara”</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search products</Text>

      <View style={styles.inputWrap}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search…"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {busy ? (
          <ActivityIndicator size="small" color="#4f46e5" />
        ) : query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.status}>{status}</View>

      <FlatList
        data={term.length >= MIN_CHARS ? results : []}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.meta}>{item.brand ? `${item.brand} · ` : ''}{item.category}</Text>
            </View>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 12 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, paddingHorizontal: 12,
  },
  icon: { fontSize: 16 },
  input: { flex: 1, paddingVertical: 12, fontSize: 16 },
  clear: { fontSize: 16, color: '#6b7280', paddingHorizontal: 4 },
  status: { minHeight: 32, justifyContent: 'center' },
  hint: { color: '#6b7280' },
  count: { color: '#4f46e5', fontWeight: '600' },
  error: { color: '#b91c1c' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  name: { fontSize: 15, fontWeight: '600', color: '#111827' },
  meta: { color: '#6b7280', fontSize: 12, marginTop: 2, textTransform: 'capitalize' },
  price: { color: '#059669', fontWeight: '700' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb' },
});
