import { useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

// Note: react-native-gesture-handler isn't available – use PanResponder + Animated.

const INITIAL = Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), from: `Sender ${i + 1}`, subject: `Message subject #${i + 1}` }));

function SwipeableRow({ item, onDelete }) {
  const translateX = useRef(new Animated.Value(0)).current;
  // TODO: PanResponder – only claim mostly-horizontal moves, follow the finger (clamp to ≤ 0),
  //       snap open / closed / full-delete on release
  // TODO: collapse height before calling onDelete, only one open row at a time
  return (
    <View style={styles.rowWrap}>
      <View style={styles.action}>
        <Pressable onPress={() => onDelete(item.id)}><Text style={styles.actionText}>Delete</Text></Pressable>
      </View>
      <Animated.View style={[styles.row, { transform: [{ translateX }] }]}>
        <Text style={styles.from}>{item.from}</Text>
        <Text style={styles.subject}>{item.subject}</Text>
      </Animated.View>
    </View>
  );
}

export default function App() {
  const [items, setItems] = useState(INITIAL);
  // TODO: openId, Undo snackbar (4 s) that restores the item at its index
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inbox</Text>
      <FlatList data={items} keyExtractor={(i) => i.id} renderItem={({ item }) => <SwipeableRow item={item} onDelete={remove} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', paddingHorizontal: 16, marginBottom: 8 },
  rowWrap: { height: 72, justifyContent: 'center' },
  action: { ...StyleSheet.absoluteFillObject, backgroundColor: '#ef4444', alignItems: 'flex-end', justifyContent: 'center', paddingRight: 20 },
  actionText: { color: '#fff', fontWeight: '700' },
  row: { height: 72, justifyContent: 'center', paddingHorizontal: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e5e7eb' },
  from: { fontWeight: '700' },
  subject: { color: '#6b7280' },
});
