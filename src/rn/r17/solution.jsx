import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const MAX = 5;
const COLUMNS = 3;
const GAP = 8;
const PADDING = 16;

// Ask once per pick; returns true if we may open the library.
async function ensurePermission() {
  const { status, granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return granted ?? status === 'granted';
}

export default function App() {
  const [avatar, setAvatar] = useState(null);
  const [photos, setPhotos] = useState([]); // [{ uri, fileName }]
  const [denied, setDenied] = useState(false);
  const [picking, setPicking] = useState(false);
  const pickingRef = useRef(false); // sync guard against double taps

  // Shared wrapper: permission check + re-entrancy guard + error handling.
  const withPicker = async (open) => {
    if (pickingRef.current) return;
    pickingRef.current = true;
    setPicking(true);
    try {
      if (!(await ensurePermission())) {
        setDenied(true);
        return;
      }
      setDenied(false);
      const result = await open();
      if (result.canceled || !result.assets?.length) return; // keep the current selection
      return result.assets;
    } catch (e) {
      console.log('Image picker failed', e);
    } finally {
      pickingRef.current = false;
      setPicking(false);
    }
  };

  const pickAvatar = async () => {
    const assets = await withPicker(() =>
      ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      }),
    );
    if (assets) setAvatar(assets[0].uri);
  };

  const remaining = MAX - photos.length;
  // 3 columns: a third of the content width minus each cell's share of the gaps.
  const { width } = useWindowDimensions();
  const cellSize = Math.floor((width - PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const cellDims = { width: cellSize, height: cellSize };

  const addPhotos = async () => {
    if (remaining <= 0) return;
    const assets = await withPicker(() =>
      ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: remaining, // the OS picker enforces it on iOS/Android...
        quality: 0.8,
      }),
    );
    if (!assets) return;
    setPhotos((prev) => {
      const seen = new Set(prev.map((p) => p.uri));
      const fresh = assets.filter((a) => !seen.has(a.uri)).map((a) => ({ uri: a.uri, fileName: a.fileName }));
      return [...prev, ...fresh].slice(0, MAX); // ...but we still clamp, since not every platform does
    });
  };

  const removePhoto = (uri) => setPhotos((prev) => prev.filter((p) => p.uri !== uri));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profile photos</Text>

      {denied && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Photo access was denied. Enable it in your device settings to choose pictures.
          </Text>
        </View>
      )}

      {/* Avatar: single image, square crop */}
      <View style={styles.avatarSection}>
        <Pressable onPress={pickAvatar} disabled={picking} accessibilityLabel="Change avatar">
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarEmoji}>👤</Text>
            </View>
          )}
          <View style={styles.editBadge}>
            <Text style={styles.editText}>✎</Text>
          </View>
        </Pressable>
        <View style={styles.avatarActions}>
          <Text style={styles.label}>Avatar</Text>
          <Text style={styles.muted}>{avatar ? 'Tap the photo to change it' : 'Tap to choose a photo'}</Text>
          {avatar && (
            <Pressable onPress={() => setAvatar(null)}>
              <Text style={styles.link}>Remove avatar</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Gallery: multiple images, limited to MAX */}
      <View style={styles.galleryHeader}>
        <Text style={styles.label}>Gallery</Text>
        <Text style={[styles.counter, remaining === 0 && styles.counterFull]}>
          {photos.length} / {MAX}
        </Text>
      </View>

      <View style={styles.grid}>
        {photos.map((p) => (
          <View key={p.uri} style={[styles.cell, cellDims]}>
            <Image source={{ uri: p.uri }} style={styles.thumb} />
            <Pressable
              onPress={() => removePhoto(p.uri)}
              style={styles.removeBtn}
              hitSlop={6}
              accessibilityLabel={`Remove ${p.fileName ?? 'photo'}`}
            >
              <Text style={styles.removeText}>✕</Text>
            </Pressable>
          </View>
        ))}
        {remaining > 0 && (
          <Pressable
            onPress={addPhotos}
            disabled={picking}
            style={({ pressed }) => [styles.cell, cellDims, styles.addCell, (pressed || picking) && { opacity: 0.6 }]}
          >
            <Text style={styles.addPlus}>＋</Text>
            <Text style={styles.addText}>Add ({remaining} left)</Text>
          </Pressable>
        )}
      </View>

      {photos.length === 0 && <Text style={[styles.muted, { marginTop: 8 }]}>No photos yet. Add up to {MAX}.</Text>}
      {remaining === 0 && <Text style={[styles.muted, { marginTop: 8 }]}>Limit reached. Remove a photo to add another.</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 48, paddingHorizontal: PADDING, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 16 },
  banner: { backgroundColor: '#fef3c7', borderRadius: 10, padding: 12, marginBottom: 16 },
  bannerText: { color: '#92400e' },
  avatarSection: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 28 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#e5e7eb' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 44 },
  editBadge: {
    position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff',
  },
  editText: { color: '#fff', fontWeight: '700' },
  avatarActions: { flex: 1, gap: 4 },
  label: { fontSize: 16, fontWeight: '700', color: '#111827' },
  muted: { color: '#6b7280' },
  link: { color: '#dc2626', marginTop: 4 },
  galleryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  counter: { color: '#4f46e5', fontWeight: '700' },
  counterFull: { color: '#dc2626' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  cell: { borderRadius: 10, overflow: 'hidden' },
  thumb: { width: '100%', height: '100%', backgroundColor: '#e5e7eb' },
  removeBtn: {
    position: 'absolute', top: 4, right: 4, width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
  },
  removeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  addCell: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#a5b4fc', backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' },
  addPlus: { fontSize: 28, color: '#4f46e5' },
  addText: { fontSize: 11, color: '#4f46e5', marginTop: 2 },
});
