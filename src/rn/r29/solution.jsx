import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

// react-native-gesture-handler (Swipeable) isn't available, so this is PanResponder + Animated.
const ROW_HEIGHT = 76;
const ACTION_WIDTH = 96;
const UNDO_MS = 4000;

const NAMES = ['Ananya', 'Ben', 'Chloe', 'Dev', 'Elena', 'Farhan', 'Grace', 'Hiro', 'Isha', 'Jonas', 'Kavya', 'Liam'];
const INITIAL = NAMES.map((name, i) => ({ id: String(i + 1), from: name, subject: ['Lunch tomorrow?', 'Invoice #20' + i, 'Weekend plans', 'PR review requested', 'Your order shipped'][i % 5] }));

const SwipeableRow = memo(function SwipeableRow({ item, isOpen, onOpen, onClose, onDelete, onPressRow }) {
  const { width } = useWindowDimensions();
  const translateX = useRef(new Animated.Value(0)).current;
  const height = useRef(new Animated.Value(ROW_HEIGHT)).current;
  const offset = useRef(0); // where the row rests (0 or -ACTION_WIDTH)
  const deleting = useRef(false);

  // PanResponder is created once – read fresh props from a ref.
  const latest = useRef({});
  latest.current = { item, width, onOpen, onClose, onDelete };

  const springTo = (to) => {
    offset.current = to;
    Animated.spring(translateX, { toValue: to, useNativeDriver: false, bounciness: 0, speed: 20 }).start();
  };

  const collapseAndDelete = () => {
    if (deleting.current) return;
    deleting.current = true;
    const { width: w, item: it, onDelete: del } = latest.current;
    Animated.sequence([
      Animated.timing(translateX, { toValue: -w, duration: 160, useNativeDriver: false }),
      Animated.timing(height, { toValue: 0, duration: 180, useNativeDriver: false }),
    ]).start(() => del(it)); // remove from data only after the animation
  };

  const pan = useRef(
    PanResponder.create({
      // Only claim mostly-horizontal moves, so vertical drags still scroll the list.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        translateX.stopAnimation();
        latest.current.onOpen(latest.current.item.id); // closes any other open row
      },
      onPanResponderMove: (_, g) => {
        const x = Math.min(0, offset.current + g.dx); // never past 0 to the right
        translateX.setValue(Math.max(x, -latest.current.width));
      },
      onPanResponderRelease: (_, g) => {
        const x = Math.min(0, offset.current + g.dx);
        const w = latest.current.width;
        if (x < -w * 0.6 || (g.vx < -2 && x < -ACTION_WIDTH)) collapseAndDelete(); // full swipe
        else if (x < -ACTION_WIDTH / 2 || g.vx < -0.5) springTo(-ACTION_WIDTH); // open
        else {
          springTo(0);
          latest.current.onClose(latest.current.item.id);
        }
      },
      onPanResponderTerminate: () => springTo(offset.current),
    })
  ).current;

  // Another row was opened (or the parent closed everything) → close this one.
  useEffect(() => {
    if (!isOpen && offset.current !== 0 && !deleting.current) springTo(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  return (
    <Animated.View style={[styles.rowWrap, { height }]}>
      <View style={styles.actionBg}>
        <Pressable onPress={collapseAndDelete} style={styles.actionBtn} accessibilityLabel={`Delete message from ${item.from}`}>
          <Text style={styles.actionText}>🗑 Delete</Text>
        </Pressable>
      </View>
      <Animated.View {...pan.panHandlers} style={[styles.row, { transform: [{ translateX }] }]}>
        <Pressable style={styles.rowInner} onPress={() => onPressRow(item.id)}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{item.from[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.from}>{item.from}</Text>
            <Text style={styles.subject} numberOfLines={1}>{item.subject}</Text>
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});

export default function App() {
  const [items, setItems] = useState(INITIAL);
  const [openId, setOpenId] = useState(null);
  const [undo, setUndo] = useState(null); // { item, index }
  const [selected, setSelected] = useState(null);
  const timer = useRef(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const openIdRef = useRef(openId);
  openIdRef.current = openId;

  useEffect(() => () => clearTimeout(timer.current), []); // no timer after unmount

  const handleOpen = useCallback((id) => setOpenId(id), []);
  const handleClose = useCallback((id) => setOpenId((cur) => (cur === id ? null : cur)), []);

  const handleDelete = useCallback((item) => {
    const index = itemsRef.current.findIndex((i) => i.id === item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setOpenId(null);
    setUndo({ item, index }); // replaces any previous snackbar
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setUndo(null), UNDO_MS);
  }, []);

  const handleUndo = () => {
    if (!undo) return;
    clearTimeout(timer.current);
    setItems((prev) => {
      const next = [...prev];
      next.splice(Math.min(undo.index, next.length), 0, undo.item); // clamp the index
      return next;
    });
    setUndo(null);
  };

  // Tapping a row while another one is open just closes the open one.
  const handlePressRow = useCallback((id) => {
    if (openIdRef.current !== null) setOpenId(null);
    else setSelected(id);
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <SwipeableRow item={item} isOpen={openId === item.id} onOpen={handleOpen} onClose={handleClose} onDelete={handleDelete} onPressRow={handlePressRow} />
    ),
    [openId, handleOpen, handleClose, handleDelete, handlePressRow]
  );

  const selectedItem = items.find((i) => i.id === selected);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inbox</Text>
      <Text style={styles.sub}>{selectedItem ? `Opened: ${selectedItem.from}` : 'Swipe a message left to delete it'}</Text>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        extraData={openId}
        onScrollBeginDrag={() => setOpenId(null)}
        ListEmptyComponent={<Text style={styles.empty}>Inbox zero 🎉</Text>}
      />
      {undo && (
        <View style={styles.snackbar}>
          <Text style={styles.snackText} numberOfLines={1}>Deleted message from {undo.item.from}</Text>
          <Pressable onPress={handleUndo} hitSlop={10}><Text style={styles.undo}>UNDO</Text></Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', paddingHorizontal: 16 },
  sub: { color: '#64748b', paddingHorizontal: 16, marginBottom: 10 },
  rowWrap: { overflow: 'hidden', backgroundColor: '#ef4444' },
  actionBg: { ...StyleSheet.absoluteFillObject, alignItems: 'flex-end', justifyContent: 'center' },
  actionBtn: { width: ACTION_WIDTH, height: '100%', alignItems: 'center', justifyContent: 'center' },
  actionText: { color: '#fff', fontWeight: '700' },
  row: { height: ROW_HEIGHT, backgroundColor: '#fff', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e2e8f0' },
  rowInner: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#4338ca', fontWeight: '800', fontSize: 16 },
  from: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  subject: { color: '#64748b', marginTop: 2 },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 40 },
  snackbar: { position: 'absolute', left: 12, right: 12, bottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14 },
  snackText: { color: '#f1f5f9', flex: 1 },
  undo: { color: '#a5b4fc', fontWeight: '800' },
});
