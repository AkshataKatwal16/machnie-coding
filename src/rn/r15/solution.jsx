import { createContext, useContext, useMemo, useReducer, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const PRODUCTS = [
  { id: 1, title: 'Wireless Headphones', price: 59.99, emoji: '🎧' },
  { id: 2, title: 'Smart Watch', price: 129.5, emoji: '⌚' },
  { id: 3, title: 'Coffee Mug', price: 12.25, emoji: '☕' },
  { id: 4, title: 'Backpack', price: 45, emoji: '🎒' },
  { id: 5, title: 'Sneakers', price: 89.9, emoji: '👟' },
  { id: 6, title: 'Desk Lamp', price: 24.75, emoji: '💡' },
];

const money = (n) => `$${n.toFixed(2)}`;

// ---------- Cart state ----------
const CartContext = createContext(null);

function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const exists = items.some((i) => i.id === action.product.id);
      if (exists) return items.map((i) => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i));
      const { id, title, price, emoji } = action.product;
      return [...items, { id, title, price, emoji, qty: 1 }];
    }
    case 'increment':
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case 'decrement':
      // Quantity never drops below 1: at 1, decrement removes the line.
      return items.flatMap((i) => (i.id !== action.id ? [i] : i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []));
    case 'remove':
      return items.filter((i) => i.id !== action.id);
    case 'clear':
      return [];
    default:
      throw new Error(`Unknown cart action: ${action.type}`);
  }
}

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  // Totals are derived, never stored. Summing in cents avoids float drift (0.1 + 0.2).
  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const cents = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.qty, 0);
    return { items, dispatch, count, total: cents / 100 };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

// ---------- UI ----------
function Button({ label, onPress, variant = 'primary', small }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.btn, styles[variant], small && styles.btnSmall, pressed && styles.pressed]}
    >
      <Text style={[styles.btnText, variant !== 'primary' && styles.btnTextAlt]}>{label}</Text>
    </Pressable>
  );
}

function Header({ screen, onToggle }) {
  const { count } = useCart();
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{screen === 'cart' ? 'Your cart' : 'Shop'}</Text>
      <Pressable onPress={onToggle} style={styles.cartBtn} accessibilityLabel={`Cart, ${count} items`}>
        <Text style={styles.cartIcon}>{screen === 'cart' ? '🛍️' : '🛒'}</Text>
        {count > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

function ProductsScreen() {
  const { items, dispatch } = useCart();
  return (
    <FlatList
      data={PRODUCTS}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const inCart = items.find((i) => i.id === item.id)?.qty ?? 0;
        return (
          <View style={styles.card}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.title}</Text>
              <Text style={styles.price}>{money(item.price)}</Text>
              {inCart > 0 && <Text style={styles.inCart}>{inCart} in cart</Text>}
            </View>
            <Button label="Add" small onPress={() => dispatch({ type: 'add', product: item })} />
          </View>
        );
      }}
    />
  );
}

function CartScreen({ onBrowse }) {
  const { items, dispatch, count, total } = useCart();

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <Button label="Browse products" onPress={onBrowse} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.name}>{item.title}</Text>
              <Text style={styles.muted}>{money(item.price)} each</Text>
              <View style={styles.qtyRow}>
                <Button label="−" small variant="secondary" onPress={() => dispatch({ type: 'decrement', id: item.id })} />
                <Text style={styles.qty}>{item.qty}</Text>
                <Button label="+" small variant="secondary" onPress={() => dispatch({ type: 'increment', id: item.id })} />
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <Text style={styles.lineTotal}>{money((Math.round(item.price * 100) * item.qty) / 100)}</Text>
              <Pressable onPress={() => dispatch({ type: 'remove', id: item.id })}>
                <Text style={styles.remove}>Remove</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.muted}>Items</Text>
          <Text style={styles.muted}>{count}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{money(total)}</Text>
        </View>
        <View style={styles.summaryActions}>
          <Button label="Clear cart" variant="danger" onPress={() => dispatch({ type: 'clear' })} />
          <Button label="Keep shopping" variant="secondary" onPress={onBrowse} />
        </View>
      </View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('products'); // minimal state-based navigation
  return (
    <CartProvider>
      <View style={styles.container}>
        <Header screen={screen} onToggle={() => setScreen((s) => (s === 'cart' ? 'products' : 'cart'))} />
        {screen === 'cart' ? <CartScreen onBrowse={() => setScreen('products')} /> : <ProductsScreen />}
      </View>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  cartBtn: { padding: 6 },
  cartIcon: { fontSize: 26 },
  badge: { position: 'absolute', top: 0, right: 0, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  list: { padding: 16, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  emoji: { fontSize: 32 },
  name: { fontSize: 15, fontWeight: '600', color: '#111827' },
  price: { color: '#059669', fontWeight: '700', marginTop: 2 },
  inCart: { color: '#4f46e5', fontSize: 12, marginTop: 2 },
  muted: { color: '#6b7280' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qty: { minWidth: 20, textAlign: 'center', fontWeight: '700', fontSize: 16 },
  lineTotal: { fontWeight: '700', color: '#111827' },
  remove: { color: '#dc2626', fontSize: 13 },
  btn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center' },
  btnSmall: { paddingVertical: 6, paddingHorizontal: 12 },
  primary: { backgroundColor: '#4f46e5' },
  secondary: { backgroundColor: '#e0e7ff' },
  danger: { backgroundColor: '#fee2e2' },
  btnText: { color: '#fff', fontWeight: '700' },
  btnTextAlt: { color: '#1f2937' },
  pressed: { opacity: 0.7 },
  summary: { borderTopWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff', padding: 16, gap: 6 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 18, fontWeight: '700' },
  totalValue: { fontSize: 18, fontWeight: '800', color: '#4f46e5' },
  summaryActions: { flexDirection: 'row', gap: 10, marginTop: 8, justifyContent: 'flex-end' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyIcon: { fontSize: 56 },
  emptyText: { fontSize: 18, color: '#6b7280' },
});
