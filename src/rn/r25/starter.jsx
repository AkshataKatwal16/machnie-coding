import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

const PAGE_SIZE = 15;
const API = 'https://dummyjson.com/posts';

// TODO: usePaginatedFetch() – items, hasMore, loadingMore, error, loadMore, refresh
//       guard concurrent loads with a ref, de-duplicate by id, ignore stale pages after a refresh

export default function App() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // TODO: replace with the hook – this only loads the first page
    fetch(`${API}?limit=${PAGE_SIZE}&skip=0`)
      .then((r) => r.json())
      .then((d) => setPosts(d.posts));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Feed</Text>
      <FlatList
        data={posts}
        keyExtractor={(p) => String(p.id)}
        renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
        ListEmptyComponent={<ActivityIndicator style={{ marginTop: 40 }} />}
        // TODO: onEndReached, footer, pull to refresh, perf props, getItemLayout
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', paddingHorizontal: 16, marginBottom: 8 },
  row: { padding: 16, borderBottomWidth: 1, borderColor: '#e5e7eb' },
});
