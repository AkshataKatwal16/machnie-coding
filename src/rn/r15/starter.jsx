import { createContext, useContext, useReducer, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const PRODUCTS = [
  { id: 1, title: 'Wireless Headphones', price: 59.99, emoji: '🎧' },
  { id: 2, title: 'Smart Watch', price: 129.5, emoji: '⌚' },
  { id: 3, title: 'Coffee Mug', price: 12.25, emoji: '☕' },
  { id: 4, title: 'Backpack', price: 45, emoji: '🎒' },
  { id: 5, title: 'Sneakers', price: 89.9, emoji: '👟' },
];

const CartContext = createContext(null);

function cartReducer(state, action) {
  // TODO: handle 'add', 'remove', 'increment', 'decrement', 'clear'
  return state;
}

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  // TODO: derive count and total with useMemo, memoise the value
  return <CartContext.Provider value={{ items, dispatch }}>{children}</CartContext.Provider>;
}

function useCart() {
  // TODO: throw if used outside CartProvider
  return useContext(CartContext);
}

export default function App() {
  const [screen, setScreen] = useState('products');
  return (
    <CartProvider>
      <View style={styles.container}>
        <Text style={styles.title}>Shop</Text>
        {/* TODO: header cart button with badge, ProductsScreen / CartScreen */}
        <FlatList
          data={PRODUCTS}
          keyExtractor={(p) => String(p.id)}
          renderItem={({ item }) => <Text style={styles.row}>{item.emoji} {item.title}</Text>}
        />
      </View>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16 },
  row: { padding: 16 },
});
