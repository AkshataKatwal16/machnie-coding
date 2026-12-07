import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const BASE = 'https://dummyjson.com/products';

export default function App() {
  const [products, setProducts] = useState([]);
  // TODO: categories, selected category, sort, loading, error

  useEffect(() => {
    // TODO: fetch `${BASE}/category-list` once for the chips
  }, []);

  useEffect(() => {
    // TODO: fetch products for the selected category (abort the previous request)
  }, []);

  // TODO: derive the sorted list with useMemo

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shop</Text>
      {/* TODO: horizontal FlatList of category chips + sort button */}
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        renderItem={({ item }) => <Text style={styles.card}>{item.title}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16 },
  card: { flex: 1, margin: 6, padding: 12, backgroundColor: '#fff' },
});
