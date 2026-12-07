import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';

const PAGE = 10;
const pageUrl = (skip) => `https://dummyjson.com/products?limit=${PAGE}&skip=${skip}&select=title,price,thumbnail`;

export default function App() {
  const [items, setItems] = useState([]);
  // TODO: total, loading, error; a ref to block duplicate requests

  const loadMore = async () => {
    // TODO: return early if already loading or everything is loaded
    // TODO: fetch pageUrl(items.length), append data.products, store data.total
  };

  useEffect(() => {
    loadMore();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Products</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
        // TODO: onEndReached, onEndReachedThreshold, ListFooterComponent
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16 },
  row: { padding: 16 },
});
