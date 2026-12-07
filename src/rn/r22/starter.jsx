import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useSelector } from 'react-redux';
import { FlatList, StyleSheet, Text, View } from 'react-native';

const API = 'https://dummyjson.com/products?limit=20&select=title,price,thumbnail,rating';

// TODO: products slice with a createAsyncThunk (status: idle | loading | succeeded | failed)

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: {} }, // { [id]: { product, qty } }
  reducers: {
    // TODO: addToCart, removeFromCart, changeQty
  },
});

const store = configureStore({ reducer: { cart: cartSlice.reducer } });

// TODO: memoized selectors for item count and subtotal (createSelector)

function ProductsScreen() {
  const items = useSelector((s) => s.cart.items);
  // TODO: dispatch the fetch thunk on mount, render loading / error / list
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Shop</Text>
      <FlatList data={[]} keyExtractor={(p) => String(p.id)} renderItem={() => null} />
      <Text>{Object.keys(items).length} lines in cart</Text>
    </View>
  );
}

// TODO: ProductDetailScreen, CartScreen and a tiny state-based navigator

export default function App() {
  return (
    <Provider store={store}>
      <ProductsScreen />
    </Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
});
