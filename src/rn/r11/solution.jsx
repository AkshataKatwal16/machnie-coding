import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const URL = 'https://dummyjson.com/users?limit=30&select=firstName,lastName,email,image,company';

// Data fetching lives in a small hook: the screen only deals with { status, users, error, retry }.
function useUsers() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'success'
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    (async () => {
      try {
        const res = await fetch(URL, { signal: controller.signal });
        // fetch does NOT reject on HTTP errors, so check the status ourselves.
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = await res.json();
        setUsers(Array.isArray(data.users) ? data.users : []);
        setStatus('success');
      } catch (e) {
        if (e.name === 'AbortError') return; // unmounted or superseded by a retry
        setError(e.message || 'Something went wrong');
        setStatus('error');
      }
    })();

    // Cleanup runs on unmount and before every re-run (retry): cancel the old request.
    return () => controller.abort();
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  return { status, users, error, retry };
}

function UserRow({ user }) {
  return (
    <View style={styles.row}>
      <Image source={{ uri: user.image }} style={styles.avatar} accessibilityIgnoresInvertColors />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
        {/* Optional chaining: some users may not have a company. */}
        {user.company?.name ? <Text style={styles.company} numberOfLines={1}>🏢 {user.company.name}</Text> : null}
      </View>
    </View>
  );
}

export default function App() {
  const { status, users, error, retry } = useUsers();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Users</Text>

      {status === 'loading' ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.muted}>Loading users…</Text>
        </View>
      ) : status === 'error' ? (
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Couldn't load users</Text>
          <Text style={styles.muted}>{error}</Text>
          <Pressable
            onPress={retry}
            accessibilityRole="button"
            style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <UserRow user={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.muted}>No users found.</Text>
            </View>
          }
          contentContainerStyle={users.length === 0 ? styles.emptyContent : styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', paddingHorizontal: 16, marginBottom: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  muted: { color: '#6b7280', textAlign: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '700', color: '#b91c1c' },
  retry: { marginTop: 8, backgroundColor: '#4f46e5', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  pressed: { opacity: 0.7 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyContent: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#e5e7eb' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#111827' },
  email: { color: '#4b5563', marginTop: 2 },
  company: { color: '#6b7280', fontSize: 12, marginTop: 2 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: '#e5e7eb' },
});
