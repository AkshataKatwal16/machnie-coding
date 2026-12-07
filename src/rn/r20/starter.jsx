import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetInfo } from '@react-native-community/netinfo';

const STORAGE_KEY = '@offline-todos';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  // TODO: loaded flag, outbox (pending sync), syncing
  const netInfo = useNetInfo();

  useEffect(() => {
    // TODO: AsyncStorage.getItem(STORAGE_KEY) -> JSON.parse in try/catch -> setTodos, set loaded
  }, []);

  useEffect(() => {
    // TODO: save when todos change, but NOT before the initial load has finished
  }, [todos]);

  // TODO: when online and outbox is not empty, simulate a sync with setTimeout

  const addTodo = () => {
    // TODO
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline todos</Text>
      <Text>{netInfo.isConnected ? 'Online' : 'Offline'}</Text>
      <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="New todo" />
      <FlatList
        data={todos}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff', marginVertical: 12 },
  row: { paddingVertical: 12 },
});
