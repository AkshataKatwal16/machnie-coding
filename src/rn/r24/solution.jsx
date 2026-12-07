import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

// ---------- Reusable BottomSheet ----------
// translateY = 0 → sheet fully open at the highest snap point; translateY = sheetH → hidden.
function BottomSheet({ visible, onClose, snapPoints = [0.25, 0.5, 0.9], initialIndex = 1, onSnap, children }) {
  const { height: windowH } = useWindowDimensions();
  const [containerH, setContainerH] = useState(windowH);
  const [mounted, setMounted] = useState(visible);

  const sheetH = Math.max(...snapPoints) * containerH;
  const offsets = useMemo(() => snapPoints.map((p) => sheetH - p * containerH), [snapPoints, sheetH, containerH]);

  const translateY = useRef(new Animated.Value(sheetH)).current;
  const currentY = useRef(sheetH);
  const startY = useRef(0);
  const snapIndex = useRef(initialIndex);

  // PanResponder is created once, so it reads the latest values from this ref.
  const latest = useRef({});
  latest.current = { sheetH, offsets, onClose, onSnap };

  useEffect(() => {
    const id = translateY.addListener(({ value }) => { currentY.current = value; });
    return () => translateY.removeListener(id);
  }, [translateY]);

  const snapTo = useCallback(
    (index, velocity = 0) => {
      snapIndex.current = index;
      latest.current.onSnap?.(index);
      Animated.spring(translateY, {
        toValue: latest.current.offsets[index],
        velocity,
        tension: 80,
        friction: 13,
        useNativeDriver: false,
      }).start();
    },
    [translateY]
  );

  // Open / close whenever the parent changes `visible` (also covers the parent closing it itself).
  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.setValue(latest.current.sheetH);
      snapTo(Math.min(initialIndex, snapPoints.length - 1));
    } else {
      Animated.timing(translateY, { toValue: latest.current.sheetH, duration: 220, useNativeDriver: false }).start(
        ({ finished }) => finished && setMounted(false)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Container resized while open → jump to the same snap point at its new position.
  useEffect(() => {
    if (visible) translateY.setValue(offsets[snapIndex.current] ?? sheetH);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerH]);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        // Catch the sheet mid-animation and continue from its real position.
        translateY.stopAnimation((v) => { startY.current = v; });
      },
      onPanResponderMove: (_, g) => {
        const { sheetH: h } = latest.current;
        let y = startY.current + g.dy;
        if (y < 0) y = y / 4; // rubber-band above the top snap point
        translateY.setValue(Math.min(y, h));
      },
      onPanResponderRelease: (_, g) => {
        const { sheetH: h, offsets: snaps, onClose: close } = latest.current;
        const projected = currentY.current + g.vy * 200; // where a fling would carry it
        const targets = [...snaps, h]; // last one = closed
        let best = 0;
        targets.forEach((t, i) => {
          if (Math.abs(t - projected) < Math.abs(targets[best] - projected)) best = i;
        });
        if (best === snaps.length) close(); // parent flips `visible` → animates out
        else snapTo(best, g.vy);
      },
      onPanResponderTerminate: () => snapTo(snapIndex.current),
    })
  ).current;

  const backdropOpacity = translateY.interpolate({ inputRange: [0, sheetH || 1], outputRange: [0.55, 0], extrapolate: 'clamp' });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none" onLayout={(e) => setContainerH(e.nativeEvent.layout.height)}>
      {mounted && (
        <>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close sheet" />
          </Animated.View>
          <Animated.View style={[styles.sheet, { height: sheetH, transform: [{ translateY }] }]}>
            <View {...pan.panHandlers} style={styles.handleArea}>
              <View style={styles.handle} />
            </View>
            {children}
          </Animated.View>
        </>
      )}
    </View>
  );
}

// ---------- Demo ----------
const SNAPS = [0.25, 0.5, 0.9];
const STOPS = ['Pickup · MG Road', 'Stop · Indiranagar', 'Stop · Koramangala', 'Stop · HSR Layout', 'Drop · Electronic City', 'Fare · ₹ 420', 'Driver · Ramesh ★ 4.9', 'Vehicle · KA 01 AB 1234'];

export default function App() {
  const [open, setOpen] = useState(false);
  const [initial, setInitial] = useState(1);
  const [snap, setSnap] = useState(null);

  const openAt = (i) => {
    setInitial(i);
    setOpen(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bottom sheet</Text>
      <Text style={styles.sub}>Drag the handle, fling it, or tap the backdrop to close.</Text>
      <View style={styles.row}>
        {SNAPS.map((p, i) => (
          <Pressable key={p} style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]} onPress={() => openAt(i)}>
            <Text style={styles.buttonText}>Open {p * 100}%</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.sub}>{open ? `Sheet open at ${snap != null ? SNAPS[snap] * 100 : '…'}%` : 'Sheet closed'}</Text>

      <BottomSheet visible={open} onClose={() => setOpen(false)} snapPoints={SNAPS} initialIndex={initial} onSnap={setSnap}>
        <Text style={styles.sheetTitle}>Your trip</Text>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
          {STOPS.map((s) => (
            <View key={s} style={styles.item}>
              <Text style={styles.itemText}>{s}</Text>
            </View>
          ))}
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 14, backgroundColor: '#f1f5f9' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a' },
  sub: { color: '#64748b' },
  row: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, backgroundColor: '#4f46e5', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 12,
  },
  handleArea: { paddingVertical: 12, alignItems: 'center', cursor: 'grab' },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: '#cbd5e1' },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a', paddingHorizontal: 20, paddingBottom: 8 },
  item: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e2e8f0' },
  itemText: { fontSize: 15, color: '#334155' },
});
