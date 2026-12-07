// Shared constants for the React Native track (safe for both server and client).
// The question content lives in src/rn/rNN/ and is read on the server (src/lib/rn-server.js).

export const RN_LEVELS = [
  { key: 'basic', label: 'Basic', range: '1–10' },
  { key: 'intermediate', label: 'Intermediate', range: '11–20' },
  { key: 'advanced', label: 'Advanced', range: '21–30' },
];

// "Most important questions to prepare first" → question ids
export const RN_PRIORITY = [
  { id: 2, label: 'Todo List with FlatList' },
  { id: 3, label: 'Login and Signup with validation' },
  { id: 11, label: 'Fetch API data into a FlatList' },
  { id: 13, label: 'Pagination / Infinite Scroll' },
  { id: 15, label: 'Shopping Cart with Context' },
  { id: 16, label: 'Debounced Search' },
  { id: 19, label: 'Chat UI with keyboard handling' },
  { id: 20, label: 'Offline Data Storage (AsyncStorage)' },
  { id: 23, label: 'Authentication Flow' },
  { id: 30, label: 'OTP Verification Screen' },
];

export const RN_STARTER = `import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  // TODO: build your solution here
  return (
    <View style={styles.container}>
      <Text>Start coding…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 48 },
});
`;

// Modules the React Native preview can import (see src/runner/Preview.jsx + scripts/rn-vendor-entry.js).
export const RN_MODULES = [
  'react',
  'react-native',
  '@react-native-async-storage/async-storage',
  'expo-image-picker',
  '@react-native-community/netinfo',
  '@reduxjs/toolkit',
  'react-redux',
];
