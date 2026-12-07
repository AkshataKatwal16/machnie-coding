import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const MAX = 5;

export default function App() {
  const [avatar, setAvatar] = useState(null);
  const [photos, setPhotos] = useState([]);
  // TODO: permission error, 'picking' flag

  const pickAvatar = async () => {
    // TODO: request permission, launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1] })
    // TODO: ignore result.canceled, otherwise setAvatar(result.assets[0].uri)
  };

  const addPhotos = async () => {
    // TODO: allowsMultipleSelection + selectionLimit = MAX - photos.length
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile photos</Text>
      <Pressable style={styles.button} onPress={pickAvatar}>
        <Text style={styles.buttonText}>Pick avatar</Text>
      </Pressable>
      {/* TODO: avatar preview, gallery grid with remove buttons, counter */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
  button: { backgroundColor: '#4f46e5', padding: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});
