import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const BASE = 'https://dummyjson.com/products';
const NUM_COLUMNS = 2;
const SORTS = ['featured', 'asc', 'desc'];
const SORT_LABEL = { featured: 'Featured', asc: 'Price ↑', desc: 'Price ↓' };
const FIELDS = 'select=title,price,rating,thumbnail&limit=30';

const titleCase = (slug) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]} accessibilityState={{ selected: active }}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function ProductCard({ item }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
      <Text style={styles.name} numberOfLines={2}>{item.title}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'success'
  const [reloadKey, setReloadKey] = useState(0);

  // Categories: loaded once. If this fails the 'All' chip still works.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${BASE}/category-list`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setCategories(Array.isArray(list) ? list : []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Products: refetch whenever the category changes. Aborting in the cleanup means a slow
  // response for an old category can never overwrite the current one.
  useEffect(() => {
    const controller = new AbortController();
    const url = category === 'all' ? `${BASE}?${FIELDS}` : `${BASE}/category/${category}?${FIELDS}`;
    setStatus('loading');
    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setProducts(data.products ?? []);
        setStatus('success');
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, [category, reloadKey]);

  // Sorting is derived data: no refetch, and we copy before sorting (sort mutates).
  const visible = useMemo(() => {
    if (sort === 'featured') return products;
    const dir = sort === 'asc' ? 1 : -1;
    return [...products].sort((a, b) => (a.price - b.price) * dir);
  }, [products, sort]);

  const chips = useMemo(() => ['all', ...categories], [categories]);
  const nextSort = () => setSort((s) => SORTS[(SORTS.indexOf(s) + 1) % SORTS.length]);

  let body;
  if (status === 'loading') {
    body = <ActivityIndicator style={styles.center} size="large" color="#4f46e5" />;
  } else if (status === 'error') {
    body = (
      <View style={styles.center}>
        <Text style={styles.error}>Couldn't load products.</Text>
        <Pressable style={styles.retry} onPress={() => setReloadKey((k) => k + 1)}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  } else {
    body = (
      <FlatList
        key={`grid-${NUM_COLUMNS}`} // numColumns can't change on the fly without a new key
        data={visible}
        numColumns={NUM_COLUMNS}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ProductCard item={item} />}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={<Text style={styles.empty}>No products in this category.</Text>}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Shop</Text>
        <Pressable onPress={nextSort} style={styles.sortBtn} accessibilityRole="button">
          <Text style={styles.sortText}>Sort: {SORT_LABEL[sort]}</Text>
        </Pressable>
      </View>

      <View>
        <FlatList
          horizontal
          data={chips}
          keyExtractor={(c) => c}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <Chip label={item === 'all' ? 'All' : titleCase(item)} active={item === category} onPress={() => setCategory(item)} />
          )}
        />
      </View>

      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  sortBtn: { backgroundColor: '#eef2ff', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 },
  sortText: { color: '#3730a3', fontWeight: '600', fontSize: 13 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb' },
  chipActive: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  chipText: { color: '#374151', fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  error: { color: '#b91c1c', fontWeight: '600' },
  retry: { backgroundColor: '#4f46e5', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '700' },
  grid: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  columns: { gap: 12 },
  // flex: 1 + maxWidth 50% keeps a lone card in the last row at half width.
  card: { flex: 1, maxWidth: '50%', backgroundColor: '#fff', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#e5e7eb' },
  thumb: { width: '100%', aspectRatio: 1, borderRadius: 8, backgroundColor: '#f3f4f6' },
  name: { marginTop: 8, fontWeight: '600', color: '#111827', minHeight: 36 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  price: { color: '#059669', fontWeight: '700' },
  rating: { color: '#d97706', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 40 },
});
