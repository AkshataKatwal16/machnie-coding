import { useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

const FAQS = [
  { id: 'q1', q: 'What is React Native?', a: 'A framework for building native apps with React.' },
  { id: 'q2', q: 'Does it run on the web?', a: 'Yes, through react-native-web.' },
  { id: 'q3', q: 'What is a FlatList?', a: 'A performant, virtualised list component.' },
];

export default function App() {
  // TODO: open ids state, single vs multiple mode

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>FAQ</Text>
      {/* TODO: mode Switch, Expand all / Collapse all */}
      {FAQS.map((item) => (
        <View key={item.id} style={styles.item}>
          {/* TODO: pressable header with a rotating chevron, answer shown when open */}
          <Text style={styles.question}>{item.q}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  container: { paddingTop: 48, paddingHorizontal: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  item: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8 },
  question: { fontSize: 16, fontWeight: '600' },
});
