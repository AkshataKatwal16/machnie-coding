import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const PAGE = 10;
const pageUrl = (skip) => `https://dummyjson.com/products?limit=${PAGE}&skip=${skip}&select=title,price,thumbnail`;

function ProductRow({ item }) {
  return (
    <View style={styles.row}>
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null); // unknown until the first response
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Refs are read synchronously, so they protect against onEndReached firing twice
  // before the `loading` state update has re-rendered.
  const loadingRef = useRef(false);
  const skipRef = useRef(0);
  const controllerRef = useRef(null);

  const hasMore = total === null || skipRef.current < total;

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return; // a page is already in flight
    if (total !== null && skipRef.current >= total) return; // everything loaded
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const res = await fetch(pageUrl(skipRef.current), { signal: controller.signal });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      skipRef.current += data.products.length;
      setTotal(data.total);
      setItems((prev) => {
        // Defensive de-duplication by id.
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...data.products.filter((p) => !seen.has(p.id))];
      });
    } catch (e) {
      if (e.name === 'AbortError') return;
      setError(e.message || 'Could not load more');
    } finally {
      if (!controller.signal.aborted) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [total]);

  useEffect(() => {
    loadMore();
    return () => controllerRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // First page: full-screen states.
  if (items.length === 0 && (loading || total === null) && !error) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  const renderFooter = () => {
    if (loading) return <ActivityIndicator style={styles.footer} color="#4f46e5" />;
    if (error) {
      return (
        <View style={styles.footer}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={loadMore} style={({ pressed }) => [styles.retry, pressed && { opacity: 0.7 }]}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    if (!hasMore) return <Text style={[styles.footer, styles.end]}>All {total} products loaded 🎉</Text>;
    return null;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Products</Text>
      <Text style={styles.sub}>
        {items.length} of {total ?? '…'} loaded
      </Text>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ProductRow item={item} />}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        onEndReached={() => {
          if (!error) loadMore(); // after an error, wait for an explicit retry
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', paddingHorizontal: 16 },
  sub: { color: '#6b7280', paddingHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  thumb: { width: 64, height: 64, borderRadius: 10, backgroundColor: '#e5e7eb' },
  name: { fontSize: 15, fontWeight: '600', color: '#111827' },
  price: { marginTop: 4, color: '#059669', fontWeight: '700' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb' },
  footer: { paddingVertical: 20, alignItems: 'center', gap: 8 },
  end: { textAlign: 'center', color: '#6b7280' },
  error: { color: '#b91c1c' },
  retry: { backgroundColor: '#4f46e5', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '700' },
});
