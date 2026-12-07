import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

function HomeScreen() {
  const [likes, setLikes] = useState(0);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Welcome 👋</Text>
      <Text style={styles.muted}>Like this post, switch tabs, then come back: the count is still here.</Text>
      <Pressable
        onPress={() => setLikes((n) => n + 1)}
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
      >
        <Text style={styles.primaryBtnText}>❤️  Like ({likes})</Text>
      </Pressable>
    </View>
  );
}

function ProfileScreen() {
  const [bio, setBio] = useState('');
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>JD</Text>
      </View>
      <Text style={styles.cardTitle}>Jane Doe</Text>
      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={styles.input}
        value={bio}
        onChangeText={setBio}
        placeholder="Tell us about yourself"
        placeholderTextColor="#9ca3af"
        multiline
        maxLength={140}
      />
      <Text style={styles.counter}>{bio.length} / 140</Text>
    </View>
  );
}

const SETTINGS = [
  { key: 'notifications', label: 'Push notifications' },
  { key: 'darkMode', label: 'Dark mode' },
  { key: 'autoplay', label: 'Autoplay videos' },
];

function SettingsScreen() {
  const [prefs, setPrefs] = useState({ notifications: true, darkMode: false, autoplay: false });
  return (
    <View style={styles.card}>
      {SETTINGS.map((s, i) => (
        <View key={s.key} style={[styles.settingRow, i > 0 && styles.settingBorder]}>
          <Text style={styles.settingLabel}>{s.label}</Text>
          <Switch
            value={prefs[s.key]}
            onValueChange={(v) => setPrefs((p) => ({ ...p, [s.key]: v }))}
            trackColor={{ true: '#a5b4fc', false: '#d1d5db' }}
            thumbColor={prefs[s.key] ? '#4f46e5' : '#f9fafb'}
            accessibilityLabel={s.label}
          />
        </View>
      ))}
    </View>
  );
}

// One config array: adding a tab is a one-line change.
const TABS = [
  { key: 'home', label: 'Home', icon: '🏠', Screen: HomeScreen },
  { key: 'profile', label: 'Profile', icon: '👤', Screen: ProfileScreen },
  { key: 'settings', label: 'Settings', icon: '⚙️', Screen: SettingsScreen },
];

export default function App() {
  const [active, setActive] = useState('home');
  // Screens are mounted lazily on first visit and then kept mounted (hidden with display: 'none').
  // That is what react-navigation's bottom tabs do: each tab keeps its local state.
  // The alternative, {active === key && <Screen />}, unmounts the screen and throws its state away.
  const [visited, setVisited] = useState({ home: true });

  const selectTab = (key) => {
    if (key === active) return; // re-tapping the active tab must not reset anything
    setActive(key);
    setVisited((v) => (v[key] ? v : { ...v, [key]: true }));
  };

  const current = TABS.find((t) => t.key === active);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{current.label}</Text>

      <View style={styles.content}>
        {TABS.filter((t) => visited[t.key]).map(({ key, Screen }) => (
          <View key={key} style={[styles.screen, { display: key === active ? 'flex' : 'none' }]}>
            <Screen />
          </View>
        ))}
      </View>

      <View style={styles.tabBar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const selected = t.key === active;
          return (
            <Pressable
              key={t.key}
              onPress={() => selectTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={t.label}
              style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
            >
              <View style={[styles.indicator, selected && styles.indicatorActive]} />
              <Text style={[styles.tabIcon, !selected && styles.tabIconInactive]}>{t.icon}</Text>
              <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: { fontSize: 28, fontWeight: '800', color: '#111827', paddingHorizontal: 20, marginBottom: 16 },
  content: { flex: 1, paddingHorizontal: 16 },
  screen: { flex: 1 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, gap: 10, borderWidth: 1, borderColor: '#eef2f7' },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#111827' },
  muted: { color: '#6b7280', lineHeight: 20 },
  primaryBtn: { marginTop: 6, backgroundColor: '#4f46e5', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  pressed: { opacity: 0.7 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#4f46e5' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    fontSize: 15,
    color: '#111827',
  },
  counter: { alignSelf: 'flex-end', fontSize: 12, color: '#9ca3af' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  settingBorder: { borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  settingLabel: { fontSize: 16, color: '#111827' },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: '#fff', paddingBottom: 8 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 0 },
  indicator: { height: 3, width: 32, borderRadius: 2, backgroundColor: 'transparent', marginBottom: 6 },
  indicatorActive: { backgroundColor: '#4f46e5' },
  tabIcon: { fontSize: 20 },
  tabIconInactive: { opacity: 0.5 },
  tabLabel: { fontSize: 12, marginTop: 2, color: '#6b7280', fontWeight: '600' },
  tabLabelActive: { color: '#4f46e5' },
});
