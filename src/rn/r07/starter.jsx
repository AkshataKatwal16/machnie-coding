import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

// TODO: ConfirmModal({ visible, title, message, confirmLabel, cancelLabel, destructive, onConfirm, onCancel })
//   <Modal transparent animationType="fade" onRequestClose={...}>
//   backdrop Pressable that closes, card that does not

const INITIAL = [
  { id: '1', name: 'Vacation photos' },
  { id: '2', name: 'Tax documents 2025' },
  { id: '3', name: 'Old resume.pdf' },
];

export default function App() {
  const [items, setItems] = useState(INITIAL);
  // TODO: state for the item pending deletion

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Files</Text>
      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <Text style={styles.name}>{item.name}</Text>
          {/* TODO: Delete button that opens the ConfirmModal */}
        </View>
      ))}
      {/* TODO: render <ConfirmModal /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', borderRadius: 12, marginBottom: 8 },
  name: { flex: 1, fontSize: 16 },
});
