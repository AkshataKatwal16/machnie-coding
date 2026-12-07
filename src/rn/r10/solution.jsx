import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const pad = (n) => String(n).padStart(2, '0');

// mm:ss.cs – minutes keep counting past 59 (e.g. 75:03.42).
function format(ms) {
  const cs = Math.floor(ms / 10) % 100;
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000);
  return `${pad(m)}:${pad(s)}.${pad(cs)}`;
}

function RoundButton({ label, onPress, disabled, color, textColor }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.round,
        { backgroundColor: color },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.roundText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused'
  const [laps, setLaps] = useState([]); // newest first: { id, split, total }
  const [, setTick] = useState(0); // only used to force re-renders while running

  // Timestamps, not tick counting: accurate even if the interval fires late.
  const startedAt = useRef(0); // Date.now() when the current run started
  const accumulated = useRef(0); // ms collected by previous runs (before pauses)

  const running = status === 'running';
  const elapsed = accumulated.current + (running ? Date.now() - startedAt.current : 0);

  // The interval only re-renders; the cleanup clears it on pause and on unmount.
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), 30);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    startedAt.current = Date.now();
    setStatus('running');
  };

  const pause = () => {
    accumulated.current += Date.now() - startedAt.current;
    setStatus('paused');
  };

  const reset = () => {
    accumulated.current = 0;
    setLaps([]);
    setStatus('idle');
  };

  const lap = () => {
    const now = accumulated.current + Date.now() - startedAt.current;
    setLaps((prev) => {
      const lastTotal = prev.length ? prev[0].total : 0;
      return [{ id: prev.length + 1, split: now - lastTotal, total: now }, ...prev];
    });
  };

  // Fastest / slowest only mean something once there are two laps to compare.
  let fastestId = null;
  let slowestId = null;
  if (laps.length >= 2) {
    const sorted = [...laps].sort((a, b) => a.split - b.split);
    fastestId = sorted[0].id;
    slowestId = sorted[sorted.length - 1].id;
  }

  const currentSplit = elapsed - (laps.length ? laps[0].total : 0);

  return (
    <View style={styles.container}>
      <Text style={styles.time} accessibilityRole="timer">
        {format(elapsed)}
      </Text>

      <View style={styles.controls}>
        {status === 'paused' ? (
          <RoundButton label="Reset" onPress={reset} color="#334155" textColor="#fff" />
        ) : (
          <RoundButton label="Lap" onPress={lap} disabled={!running} color="#334155" textColor="#fff" />
        )}
        {running ? (
          <RoundButton label="Pause" onPress={pause} color="#7f1d1d" textColor="#fca5a5" />
        ) : (
          <RoundButton
            label={status === 'paused' ? 'Resume' : 'Start'}
            onPress={start}
            color="#14532d"
            textColor="#86efac"
          />
        )}
      </View>

      <FlatList
        data={laps}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          status !== 'idle' ? (
            <View style={styles.lapRow}>
              <Text style={styles.lapText}>Lap {laps.length + 1}</Text>
              <Text style={styles.lapText}>{format(currentSplit)}</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          status === 'idle' ? <Text style={styles.empty}>Press Start, then Lap to record splits.</Text> : null
        }
        renderItem={({ item }) => {
          const color = item.id === fastestId ? styles.fastest : item.id === slowestId ? styles.slowest : null;
          return (
            <View style={styles.lapRow}>
              <Text style={[styles.lapText, color]}>Lap {item.id}</Text>
              <Text style={[styles.lapTotal, color]}>{format(item.total)}</Text>
              <Text style={[styles.lapText, color]}>{format(item.split)}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#0f172a' },
  time: {
    fontSize: 64,
    fontWeight: '200',
    color: '#f8fafc',
    textAlign: 'center',
    marginVertical: 36,
    fontVariant: ['tabular-nums'], // digits don't jiggle as they change
  },
  controls: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  round: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#334155',
  },
  lapText: { color: '#e2e8f0', fontSize: 16, fontVariant: ['tabular-nums'] },
  lapTotal: { color: '#64748b', fontSize: 13, fontVariant: ['tabular-nums'] },
  fastest: { color: '#4ade80' },
  slowest: { color: '#f87171' },
  empty: { color: '#64748b', textAlign: 'center', marginTop: 24 },
});
