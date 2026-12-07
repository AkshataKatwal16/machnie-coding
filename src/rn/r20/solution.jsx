import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetInfo } from '@react-native-community/netinfo';

const STORAGE_KEY = '@offline-todos/v1';
const EMPTY = { todos: [], outbox: [] };

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

// Defensive parse: corrupted or old-format data must never crash the app.
function parseStored(raw) {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw);
    return {
      todos: Array.isArray(data.todos) ? data.todos : [],
      outbox: Array.isArray(data.outbox) ? data.outbox : [],
    };
  } catch (e) {
    console.log('Stored data was corrupted, starting fresh', e.message);
    return EMPTY;
  }
}

export default function App() {
  // todos and outbox live in one object so they are always saved together.
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncRound, setSyncRound] = useState(0); // bumps after each sync so leftovers get picked up
  const [text, setText] = useState('');

  const netInfo = useNetInfo();
  // isConnected is null while unknown; isInternetReachable may be null too.
  const online = netInfo.isConnected === true && netInfo.isInternetReachable !== false;
  const { todos, outbox } = data;
  const hasPending = outbox.length > 0;
  const outboxRef = useRef(outbox);
  outboxRef.current = outbox; // latest outbox, read by the sync effect without re-running it

  // 1. Load once on mount.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => !cancelled && setData(parseStored(raw)))
      .catch((e) => console.log('Load failed', e))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Save on every change, but only after the load: otherwise the empty initial
  //    state would overwrite what is stored.
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((e) => console.log('Save failed', e));
  }, [data, loaded]);

  // 3. Sync the outbox whenever we are online and have pending changes.
  //    Depending on hasPending (not outbox) means new edits don't restart a running sync.
  useEffect(() => {
    if (!loaded || !online || !hasPending) return;
    const sentIds = new Set(outboxRef.current.map((op) => op.id)); // snapshot of what we "send"
    setSyncing(true);
    const timer = setTimeout(() => {
      console.log(`Synced ${sentIds.size} change(s)`);
      // Remove only what was sent: changes made during the sync stay pending.
      setData((d) => ({ ...d, outbox: d.outbox.filter((op) => !sentIds.has(op.id)) }));
      setSyncing(false);
      setSyncRound((r) => r + 1);
    }, 1200);
    // Going offline (or unmounting) cancels the sync: the entries stay pending.
    return () => {
      clearTimeout(timer);
      setSyncing(false);
    };
  }, [loaded, online, hasPending, syncRound]);

  // Every mutation updates the todos AND records an outbox entry.
  const mutate = (type, todoId, update) =>
    setData((d) => ({
      todos: update(d.todos),
      outbox: [...d.outbox, { id: uid(), type, todoId, at: Date.now() }],
    }));

  const addTodo = () => {
    const title = text.trim();
    if (!title) return;
    const todo = { id: uid(), title, done: false };
    mutate('create', todo.id, (list) => [todo, ...list]);
    setText('');
  };

  const toggleTodo = (id) => mutate('update', id, (list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const deleteTodo = (id) => mutate('delete', id, (list) => list.filter((t) => t.id !== id));

  const clearStorage = () =>
    Alert.alert('Clear storage?', 'This deletes all saved todos and pending changes.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setData(EMPTY);
        },
      },
    ]);

  if (!loaded) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.muted}>Loading saved todos…</Text>
      </View>
    );
  }

  const statusLabel = netInfo.isConnected === null ? 'Checking…' : online ? 'Online' : 'Offline';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Offline todos</Text>
        <View style={[styles.badge, online ? styles.badgeOnline : styles.badgeOffline]}>
          <View style={[styles.dot, { backgroundColor: online ? '#10b981' : '#ef4444' }]} />
          <Text style={[styles.badgeText, { color: online ? '#065f46' : '#991b1b' }]}>{statusLabel}</Text>
        </View>
      </View>

      <View style={styles.syncBar}>
        {syncing ? (
          <>
            <ActivityIndicator size="small" color="#4f46e5" />
            <Text style={styles.syncText}>Syncing {outbox.length} change(s)…</Text>
          </>
        ) : outbox.length > 0 ? (
          <Text style={styles.syncText}>
            ⏳ {outbox.length} change{outbox.length === 1 ? '' : 's'} pending sync{online ? '' : ' (will sync when online)'}
          </Text>
        ) : (
          <Text style={[styles.syncText, { color: '#059669' }]}>✓ All changes synced</Text>
        )}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="What needs doing?"
          placeholderTextColor="#9ca3af"
          onSubmitEditing={addTodo}
          returnKeyType="done"
        />
        <Pressable style={[styles.addBtn, !text.trim() && styles.disabled]} onPress={addTodo} disabled={!text.trim()}>
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={todos}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.muted, { textAlign: 'center', marginTop: 32 }]}>No todos yet. They are saved on this device.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable style={styles.rowMain} onPress={() => toggleTodo(item.id)} accessibilityRole="checkbox" accessibilityState={{ checked: item.done }}>
              <View style={[styles.check, item.done && styles.checkDone]}>
                {item.done && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={[styles.todoText, item.done && styles.todoDone]}>{item.title}</Text>
            </Pressable>
            <Pressable onPress={() => deleteTodo(item.id)} hitSlop={8} accessibilityLabel={`Delete ${item.title}`}>
              <Text style={styles.delete}>🗑️</Text>
            </Pressable>
          </View>
        )}
      />

      <Pressable style={styles.clearBtn} onPress={clearStorage}>
        <Text style={styles.clearText}>Clear storage</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  badgeOnline: { backgroundColor: '#d1fae5' },
  badgeOffline: { backgroundColor: '#fee2e2' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  syncBar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28, marginTop: 8 },
  syncText: { color: '#6b7280', fontSize: 13 },
  inputRow: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', fontSize: 15 },
  addBtn: { backgroundColor: '#4f46e5', borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '700' },
  disabled: { opacity: 0.4 },
  list: { gap: 8, paddingBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#a5b4fc', alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  checkMark: { color: '#fff', fontSize: 12, fontWeight: '800' },
  todoText: { flex: 1, fontSize: 15, color: '#111827' },
  todoDone: { color: '#9ca3af', textDecorationLine: 'line-through' },
  delete: { fontSize: 16 },
  muted: { color: '#6b7280' },
  clearBtn: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 16, marginBottom: 12 },
  clearText: { color: '#dc2626', fontWeight: '600' },
});
