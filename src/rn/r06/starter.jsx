import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

const TABS = [
  { key: 'home', label: 'Home', icon: '🏠' },
  { key: 'profile', label: 'Profile', icon: '👤' },
  { key: 'settings', label: 'Settings', icon: '⚙️' },
];

// TODO: HomeScreen (counter), ProfileScreen (bio TextInput), SettingsScreen (Switches)

export default function App() {
  const [active, setActive] = useState('home');

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{active}</Text>

      <View style={styles.content}>
        {/* TODO: render the active screen. Should inactive screens unmount or stay mounted? */}
        <Text>Active tab: {active}</Text>
      </View>

      <View style={styles.tabBar}>
        {/* TODO: one Pressable per tab, highlight the active one */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: { fontSize: 24, fontWeight: '700', paddingHorizontal: 20, marginBottom: 12 },
  content: { flex: 1, paddingHorizontal: 20 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: '#fff', height: 64 },
});
