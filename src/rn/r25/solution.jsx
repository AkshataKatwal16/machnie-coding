import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const PAGE_SIZE = 15;
const API = 'https://dummyjson.com/posts';
const ROW_HEIGHT = 112; // fixed → getItemLayout can skip measuring

// ---------- Reusable paging hook ----------
function usePaginatedFetch(baseUrl, pageSize) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('initial'); // 'initial' | 'more' | 'refresh' | null

  const skipRef = useRef(0);
  const hasMoreRef = useRef(true);
  const inFlight = useRef(false); // guards against onEndReached firing repeatedly
  const errorRef = useRef(false);
  const generation = useRef(0); // bumped on refresh/unmount → older responses are ignored
  const abortRef = useRef(null);

  const load = useCallback(
    async ({ reset = false, refreshing = false } = {}) => {
      if (!reset && (inFlight.current || !hasMoreRef.current)) return;
      if (reset) abortRef.current?.abort(); // drop any in-flight next page

      const gen = reset ? ++generation.current : generation.current;
      const skip = reset ? 0 : skipRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      inFlight.current = true;
      errorRef.current = false;
      setError(null);
      setMode(reset ? (refreshing ? 'refresh' : 'initial') : 'more');

      try {
        const res = await fetch(`${baseUrl}?limit=${pageSize}&skip=${skip}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (gen !== generation.current) return; // stale page

        skipRef.current = skip + data.posts.length;
        hasMoreRef.current = data.posts.length > 0 && skipRef.current < data.total;
        setTotal(data.total);
        setHasMore(hasMoreRef.current);
        setItems((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((p) => p.id));
          return [...base, ...data.posts.filter((p) => !seen.has(p.id))]; // de-duplicate by id
        });
      } catch (e) {
        if (e.name === 'AbortError' || gen !== generation.current) return;
        errorRef.current = true;
        setError(e.message || 'Something went wrong');
      } finally {
        if (gen === generation.current) {
          inFlight.current = false;
          setMode(null);
        }
      }
    },
    [baseUrl, pageSize]
  );

  useEffect(() => {
    load({ reset: true });
    return () => {
      generation.current++; // nothing may set state after unmount
      abortRef.current?.abort();
    };
  }, [load]);

  // Don't auto-retry on every scroll after a failure – wait for the user to press Retry.
  const loadMore = useCallback(() => { if (!errorRef.current) load(); }, [load]);
  const retry = useCallback(() => load(), [load]);
  const refresh = useCallback(() => load({ reset: true, refreshing: true }), [load]);

  return {
    items, total, hasMore, error, loadMore, retry, refresh,
    loading: mode === 'initial',
    loadingMore: mode === 'more',
    refreshing: mode === 'refresh',
  };
}

// ---------- Row: memoized, fixed height ----------
const PostRow = memo(function PostRow({ post }) {
  return (
    <View style={styles.rowWrap}>
      <View style={styles.card}>
        <Text style={styles.postTitle} numberOfLines={1}>#{post.id} · {post.title}</Text>
        <Text style={styles.postBody} numberOfLines={2}>{post.body}</Text>
        <Text style={styles.meta}>👍 {post.reactions?.likes ?? 0}   👁 {post.views ?? 0}</Text>
      </View>
    </View>
  );
});

// Module-scope helpers never change identity.
const keyExtractor = (p) => String(p.id);
const getItemLayout = (_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index });

export default function App() {
  const { items, total, hasMore, error, loading, loadingMore, refreshing, loadMore, retry, refresh } =
    usePaginatedFetch(API, PAGE_SIZE);

  const renderItem = useCallback(({ item }) => <PostRow post={item} />, []);

  const renderFooter = () => {
    if (loadingMore) return <ActivityIndicator style={styles.footer} color="#4f46e5" />;
    if (error && items.length > 0)
      return (
        <View style={styles.footer}>
          <Text style={styles.error}>Couldn't load more: {error}</Text>
          <Pressable style={styles.retry} onPress={retry}><Text style={styles.retryText}>Retry</Text></Pressable>
        </View>
      );
    if (!hasMore && items.length > 0) return <Text style={[styles.footer, styles.end]}>You're all caught up 🎉</Text>;
    return null;
  };

  let content;
  if (loading && items.length === 0) content = <ActivityIndicator size="large" color="#4f46e5" style={{ marginTop: 60 }} />;
  else if (error && items.length === 0)
    content = (
      <View style={styles.center}>
        <Text style={styles.error}>Failed to load posts: {error}</Text>
        <Pressable style={styles.retry} onPress={refresh}><Text style={styles.retryText}>Try again</Text></Pressable>
      </View>
    );
  else
    content = (
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={<Text style={[styles.footer, styles.end]}>No posts yet.</Text>}
        refreshing={refreshing}
        onRefresh={refresh}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{ paddingHorizontal: 12 }}
      />
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Feed</Text>
        {total > 0 && <Text style={styles.count}>{items.length} / {total}</Text>}
      </View>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f1f5f9' },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a' },
  count: { color: '#64748b', fontVariant: ['tabular-nums'] },
  rowWrap: { height: ROW_HEIGHT, paddingVertical: 5 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, gap: 4, borderWidth: 1, borderColor: '#e2e8f0' },
  postTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  postBody: { fontSize: 13, color: '#475569', lineHeight: 18 },
  meta: { fontSize: 12, color: '#94a3b8' },
  footer: { paddingVertical: 20, alignItems: 'center', gap: 8 },
  end: { textAlign: 'center', color: '#64748b' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  error: { color: '#b91c1c', textAlign: 'center' },
  retry: { backgroundColor: '#4f46e5', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
});
