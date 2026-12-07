import { useEffect, useState } from 'react';
import { configureStore, createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const API = 'https://dummyjson.com/products?limit=20&select=title,price,thumbnail,rating';

// ---------- products slice ----------
const fetchProducts = createAsyncThunk(
  'products/fetch',
  async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.products;
  },
  // Skip the request if one is already running (double taps on Retry, StrictMode double effects).
  { condition: (_, { getState }) => getState().products.status !== 'loading' }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: { list: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.status = 'succeeded'; s.list = a.payload; })
      .addCase(fetchProducts.rejected, (s, a) => { s.status = 'failed'; s.error = a.error.message; });
  },
});

// ---------- cart slice: items keyed by id for O(1) updates ----------
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: {} }, // { [id]: { product, qty } }
  reducers: {
    addToCart(state, { payload: product }) {
      const line = state.items[product.id];
      if (line) line.qty += 1; // same product → bump quantity (Immer lets us "mutate")
      else state.items[product.id] = { product, qty: 1 };
    },
    changeQty(state, { payload: { id, delta } }) {
      const line = state.items[id];
      if (!line) return;
      line.qty += delta;
      if (line.qty <= 0) delete state.items[id];
    },
    removeFromCart(state, { payload: id }) {
      delete state.items[id];
    },
  },
});
const { addToCart, changeQty, removeFromCart } = cartSlice.actions;

const store = configureStore({ reducer: { products: productsSlice.reducer, cart: cartSlice.reducer } });

// ---------- memoized selectors ----------
const selectCartItems = (s) => s.cart.items;
const selectCartLines = createSelector([selectCartItems], (items) => Object.values(items));
const selectCartCount = createSelector([selectCartLines], (lines) => lines.reduce((n, l) => n + l.qty, 0));
const selectSubtotal = createSelector([selectCartLines], (lines) =>
  lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
);
const selectQtyById = (s, id) => s.cart.items[id]?.qty ?? 0;

const money = (n) => `$${n.toFixed(2)}`;

// ---------- UI ----------
function Header({ title, onBack, onCart }) {
  const count = useSelector(selectCartCount);
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10}><Text style={styles.back}>‹ Back</Text></Pressable>
      ) : <View style={{ width: 60 }} />}
      <Text style={styles.headerTitle}>{title}</Text>
      {onCart ? (
        <Pressable onPress={onCart} style={styles.cartBtn} accessibilityLabel={`Cart, ${count} items`}>
          <Text style={{ fontSize: 20 }}>🛒</Text>
          {count > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View>}
        </Pressable>
      ) : <View style={{ width: 60 }} />}
    </View>
  );
}

function ProductsScreen({ navigate }) {
  const dispatch = useDispatch();
  const { list, status, error } = useSelector((s) => s.products);

  useEffect(() => {
    // Data lives in the store, not in this component, so a late response after unmount is harmless.
    if (status === 'idle') dispatch(fetchProducts());
  }, [status, dispatch]);

  let body;
  if (status === 'loading' || status === 'idle') body = <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  else if (status === 'failed')
    body = (
      <View style={styles.center}>
        <Text style={styles.error}>Could not load products: {error}</Text>
        <Pressable style={styles.primary} onPress={() => dispatch(fetchProducts())}><Text style={styles.primaryText}>Retry</Text></Pressable>
      </View>
    );
  else
    body = (
      <FlatList
        data={list}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 12, gap: 10 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigate({ name: 'detail', id: item.id })}>
            <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.pTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
              <Text style={styles.price}>{money(item.price)}</Text>
            </View>
            <Pressable style={styles.addBtn} onPress={() => dispatch(addToCart(item))}><Text style={styles.addText}>+ Add</Text></Pressable>
          </Pressable>
        )}
      />
    );

  return (
    <View style={{ flex: 1 }}>
      <Header title="Shop" onCart={() => navigate({ name: 'cart' })} />
      {body}
    </View>
  );
}

function ProductDetailScreen({ id, goBack, navigate }) {
  const dispatch = useDispatch();
  const product = useSelector((s) => s.products.list.find((p) => p.id === id));
  const inCart = useSelector((s) => selectQtyById(s, id));
  if (!product) return <Header title="Not found" onBack={goBack} />;
  return (
    <View style={{ flex: 1 }}>
      <Header title="Details" onBack={goBack} onCart={() => navigate({ name: 'cart' })} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Image source={{ uri: product.thumbnail }} style={styles.hero} resizeMode="contain" />
        <Text style={styles.dTitle}>{product.title}</Text>
        <Text style={styles.rating}>★ {product.rating.toFixed(1)}</Text>
        <Text style={styles.dPrice}>{money(product.price)}</Text>
        {inCart > 0 && <Text style={styles.muted}>{inCart} in your cart</Text>}
        <Pressable style={styles.primary} onPress={() => dispatch(addToCart(product))}><Text style={styles.primaryText}>Add to cart</Text></Pressable>
      </ScrollView>
    </View>
  );
}

function CartScreen({ goBack }) {
  const dispatch = useDispatch();
  const lines = useSelector(selectCartLines);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectSubtotal);
  return (
    <View style={{ flex: 1 }}>
      <Header title="Cart" onBack={goBack} />
      {lines.length === 0 ? (
        <View style={styles.center}><Text style={{ fontSize: 40 }}>🛍️</Text><Text style={styles.muted}>Your cart is empty</Text></View>
      ) : (
        <>
          <FlatList
            data={lines}
            keyExtractor={(l) => String(l.product.id)}
            contentContainerStyle={{ padding: 12, gap: 10 }}
            renderItem={({ item: { product, qty } }) => (
              <View style={styles.card}>
                <Image source={{ uri: product.thumbnail }} style={styles.thumbSm} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pTitle} numberOfLines={1}>{product.title}</Text>
                  <Text style={styles.muted}>{money(product.price * qty)}</Text>
                  <Pressable onPress={() => dispatch(removeFromCart(product.id))}><Text style={styles.remove}>Remove</Text></Pressable>
                </View>
                <View style={styles.qtyRow}>
                  <Pressable style={styles.qtyBtn} onPress={() => dispatch(changeQty({ id: product.id, delta: -1 }))}><Text style={styles.qtyText}>−</Text></Pressable>
                  <Text style={styles.qty}>{qty}</Text>
                  <Pressable style={styles.qtyBtn} onPress={() => dispatch(changeQty({ id: product.id, delta: 1 }))}><Text style={styles.qtyText}>+</Text></Pressable>
                </View>
              </View>
            )}
          />
          <View style={styles.footer}>
            <Text style={styles.muted}>{count} item{count === 1 ? '' : 's'}</Text>
            <Text style={styles.total}>Subtotal {money(subtotal)}</Text>
          </View>
        </>
      )}
    </View>
  );
}

// Tiny stack navigator: an array of routes in state.
function Navigator() {
  const [stack, setStack] = useState([{ name: 'products' }]);
  const navigate = (route) => setStack((s) => [...s, route]);
  const goBack = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const route = stack[stack.length - 1];
  if (route.name === 'detail') return <ProductDetailScreen id={route.id} goBack={goBack} navigate={navigate} />;
  if (route.name === 'cart') return <CartScreen goBack={goBack} />;
  return <ProductsScreen navigate={navigate} />;
}

export default function App() {
  return (
    <Provider store={store}>
      <View style={styles.container}>
        <Navigator />
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderColor: '#e5e7eb' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#111827' },
  back: { color: '#4f46e5', fontSize: 16, width: 60 },
  cartBtn: { width: 60, alignItems: 'flex-end' },
  badge: { position: 'absolute', top: -6, right: -8, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  error: { color: '#b91c1c', textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eef2f7' },
  thumb: { width: 64, height: 64, borderRadius: 10, backgroundColor: '#f1f5f9' },
  thumbSm: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#f1f5f9' },
  pTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  rating: { color: '#f59e0b', fontSize: 12, marginTop: 2 },
  price: { fontWeight: '700', color: '#4f46e5', marginTop: 2 },
  addBtn: { backgroundColor: '#eef2ff', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  addText: { color: '#4338ca', fontWeight: '700' },
  hero: { width: '100%', height: 220, borderRadius: 16, backgroundColor: '#fff' },
  dTitle: { fontSize: 22, fontWeight: '800', color: '#111827' },
  dPrice: { fontSize: 24, fontWeight: '800', color: '#4f46e5' },
  muted: { color: '#6b7280' },
  primary: { backgroundColor: '#4f46e5', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  remove: { color: '#ef4444', fontSize: 13, marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 18, fontWeight: '700', color: '#111827' },
  qty: { minWidth: 20, textAlign: 'center', fontWeight: '700' },
  footer: { padding: 16, borderTopWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff', gap: 4 },
  total: { fontSize: 20, fontWeight: '800', color: '#111827' },
});
