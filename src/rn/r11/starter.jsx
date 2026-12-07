import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const URL = 'https://dummyjson.com/users?limit=30&select=firstName,lastName,email,image,company';

export default function App() {
  // TODO: state for users, loading and error
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // TODO: fetch URL with an AbortController, check res.ok, store data.users
    // TODO: return a cleanup that aborts the request
  }, []);

  // TODO: loading -> ActivityIndicator, error -> message + Retry button

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Users</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          // TODO: avatar Image, name, email, company
          <Text>{item.firstName}</Text>
        )}
        // TODO: ListEmptyComponent, ItemSeparatorComponent
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16, marginBottom: 8 },
});
