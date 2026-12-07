import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

// Reusable and stateless: the parent decides what confirm / cancel mean.
function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel} // Android back button
    >
      {/* Full-screen backdrop: tapping it cancels. */}
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Close dialog">
        {/* Inner Pressable with no onPress swallows taps so the card doesn't close the modal. */}
        <Pressable style={styles.card} onPress={() => {}} accessibilityRole="alert">
          <Text style={styles.modalTitle}>{title}</Text>
          {!!message && <Text style={styles.message}>{message}</Text>}
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [styles.btn, styles.cancelBtn, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.btn,
                destructive ? styles.destructiveBtn : styles.confirmBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const INITIAL = [
  { id: '1', name: 'Vacation photos', icon: '🏖️' },
  { id: '2', name: 'Tax documents 2025', icon: '🧾' },
  { id: '3', name: 'Old resume.pdf', icon: '📄' },
  { id: '4', name: 'Project notes', icon: '📝' },
];

export default function App() {
  const [items, setItems] = useState(INITIAL);
  // Which item the dialog is about. Kept separate from `open` so the text doesn't
  // vanish while the modal is still fading out after a close.
  const [pending, setPending] = useState(null);
  const [open, setOpen] = useState(false);

  const askDelete = (item) => {
    setPending(item);
    setOpen(true);
  };
  const closeModal = () => setOpen(false);
  const confirmDelete = () => {
    if (pending) setItems((prev) => prev.filter((i) => i.id !== pending.id));
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Files</Text>
      <Text style={styles.subtitle}>{items.length} items</Text>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🗂️</Text>
          <Text style={styles.muted}>No files left.</Text>
          <Pressable onPress={() => setItems(INITIAL)} style={({ pressed }) => [styles.restore, pressed && styles.pressed]}>
            <Text style={styles.restoreText}>Restore files</Text>
          </Pressable>
        </View>
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.icon}>{item.icon}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Pressable
              onPress={() => askDelete(item)}
              accessibilityLabel={`Delete ${item.name}`}
              style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        ))
      )}

      <ConfirmModal
        visible={open}
        title="Delete file?"
        message={pending ? `“${pending.name}” will be permanently deleted. This can't be undone.` : ''}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={closeModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  subtitle: { color: '#6b7280', marginBottom: 16, marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eef2f7',
  },
  icon: { fontSize: 20 },
  name: { flex: 1, fontSize: 16, color: '#111827' },
  deleteBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#fee2e2' },
  deleteText: { color: '#b91c1c', fontWeight: '700', fontSize: 13 },
  pressed: { opacity: 0.7 },
  empty: { alignItems: 'center', marginTop: 48, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  muted: { color: '#6b7280' },
  restore: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: '#e0e7ff' },
  restoreText: { color: '#3730a3', fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  message: { marginTop: 8, color: '#4b5563', lineHeight: 20 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  btn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  cancelBtn: { backgroundColor: '#f3f4f6' },
  confirmBtn: { backgroundColor: '#4f46e5' },
  destructiveBtn: { backgroundColor: '#dc2626' },
  cancelText: { color: '#374151', fontWeight: '700' },
  confirmText: { color: '#fff', fontWeight: '700' },
});
