import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  // TODO: keep the count in state (0..20)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Counter</Text>
      {/* TODO: show the count */}
      {/* TODO: −, Reset and + buttons (Pressable), disabled at the limits */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 22, fontWeight: '700' },
});
