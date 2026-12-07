import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

const quotesUrl = () => `https://dummyjson.com/quotes?limit=10&skip=${Math.floor(Math.random() * 1400)}`;

export default function App() {
  const [quotes, setQuotes] = useState([]);
  // TODO: loading (first load), refreshing (pull), error, lastUpdated

  useEffect(() => {
    // TODO: initial load
  }, []);

  const onRefresh = () => {
    // TODO: set refreshing, fetch a new page, keep old data if it fails
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quotes</Text>
      {/* TODO: "Last updated" line and error banner */}
      <FlatList
        data={quotes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Text style={styles.quote}>{item.quote}</Text>}
        // TODO: refreshControl={<RefreshControl refreshing={...} onRefresh={onRefresh} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16 },
  quote: { padding: 16 },
});
