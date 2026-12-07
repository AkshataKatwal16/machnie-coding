import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

// TODO: format(ms) -> "mm:ss.cs"

export default function App() {
  // TODO: status ('idle' | 'running' | 'paused'), startedAt + accumulated time, laps
  // TODO: while running, a setInterval that re-renders (cleared on pause / unmount)
  const elapsed = 0;

  return (
    <View style={styles.container}>
      <Text style={styles.time}>00:00.00</Text>

      <View style={styles.controls}>
        {/* TODO: Lap / Reset button and Start / Pause / Resume button */}
      </View>

      {/* TODO: laps list (newest first), highlight fastest / slowest */}
      <FlatList data={[]} keyExtractor={(item) => String(item.id)} renderItem={() => null} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#0f172a' },
  time: { fontSize: 64, fontWeight: '200', color: '#fff', textAlign: 'center', marginVertical: 32 },
  controls: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
});
