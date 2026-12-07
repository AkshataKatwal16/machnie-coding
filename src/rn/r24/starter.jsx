import { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

const SNAP_POINTS = [0.25, 0.5, 0.9];

function BottomSheet({ visible, onClose, children }) {
  const translateY = useRef(new Animated.Value(0)).current;
  // TODO: measure the container height (onLayout) and compute snap offsets
  // TODO: PanResponder on the handle: drag, then snap using the release velocity
  // TODO: animate in/out when `visible` changes, backdrop that fades and closes on tap
  if (!visible) return null;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        <View style={styles.handle} />
        {children}
      </Animated.View>
    </View>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bottom sheet</Text>
      <Pressable style={styles.button} onPress={() => setOpen(true)}>
        <Text style={styles.buttonText}>Open sheet</Text>
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <Text style={{ padding: 16 }}>Sheet content</Text>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 16, backgroundColor: '#f1f5f9' },
  title: { fontSize: 26, fontWeight: '800' },
  button: { backgroundColor: '#4f46e5', padding: 14, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#cbd5e1', marginVertical: 10 },
});
