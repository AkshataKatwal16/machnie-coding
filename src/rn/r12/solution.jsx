import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

// A random skip gives a different page of quotes on every refresh.
const quotesUrl = () => `https://dummyjson.com/quotes?limit=10&skip=${Math.floor(Math.random() * 1400)}`;
const formatTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function App() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true); // first load: full-screen spinner
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh spinner
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const controllerRef = useRef(null);
  const busyRef = useRef(false); // sync guard: state updates are async, a ref is not

  // One loader for both modes; only the flag it toggles differs.
  const load = useCallback(async (mode) => {
    if (busyRef.current) return; // ignore a second pull while one is in flight
    busyRef.current = true;
    const setBusy = mode === 'refresh' ? setRefreshing : setLoading;
    setBusy(true);
    setError(null);

    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const res = await fetch(quotesUrl(), { signal: controller.signal });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setQuotes(data.quotes ?? []);
      setLastUpdated(new Date());
    } catch (e) {
      if (e.name === 'AbortError') return;
      // On refresh we keep the old quotes: only the banner appears.
      setError(e.message || 'Something went wrong');
    } finally {
      if (!controller.signal.aborted) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }, []);

  useEffect(() => {
    load('initial');
    return () => controllerRef.current?.abort(); // unmount: cancel whatever is pending
  }, [load]);

  const onRefresh = useCallback(() => load('refresh'), [load]);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  // Initial load failed and we have nothing to show.
  if (error && quotes.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorTitle}>Couldn't load quotes</Text>
        <Text style={styles.muted}>{error}</Text>
        <Pressable style={({ pressed }) => [styles.retry, pressed && { opacity: 0.7 }]} onPress={() => load('initial')}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quotes</Text>
        {lastUpdated && <Text style={styles.updated}>Last updated {formatTime(lastUpdated)}</Text>}
        <Text style={styles.tip}>Pull down to refresh</Text>
      </View>

      {error && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Refresh failed: {error}. Showing previous quotes.</Text>
        </View>
      )}

      <FlatList
        data={quotes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.quote}>“{item.quote}”</Text>
            <Text style={styles.author}>— {item.author}</Text>
          </View>
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4f46e5']} tintColor="#4f46e5" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  header: { paddingHorizontal: 16, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  muted: { color: '#6b7280', textAlign: 'center' },
  updated: { color: '#6b7280', marginTop: 2 },
  tip: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: '#b91c1c' },
  retry: { marginTop: 8, backgroundColor: '#4f46e5', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  banner: { marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: 8, backgroundColor: '#fee2e2' },
  bannerText: { color: '#991b1b', fontSize: 13 },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  quote: { fontSize: 15, color: '#1f2937', lineHeight: 21 },
  author: { marginTop: 8, color: '#4f46e5', fontWeight: '600', textAlign: 'right' },
});
