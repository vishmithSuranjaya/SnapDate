import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ViewShot from 'react-native-view-shot';


export default function HomeScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [captureStamp, setCaptureStamp] = useState<string | null>(null);
  
  const viewShotRef = useRef<ViewShot | null>(null);

  const handlePickImage = async () => {
    // Request permission to access media library
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant permission to access your photos to upload an image.'
      );
      return;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
      exif: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImageUri(asset.uri);

      // Capture date-time just for naming the file
      const exif = asset.exif as Record<string, unknown> | undefined;
      const dt =
        (exif?.DateTimeOriginal as string | undefined) ||
        (exif?.DateTime as string | undefined) ||
        (exif?.DateTimeDigitized as string | undefined);
      let stamp = '';
      if (dt && typeof dt === 'string') {
        // Convert EXIF (timezone-less) to device-local time for naming
        const [datePart, timePart] = dt.split(' ');
        if (datePart && timePart) {
          const [y, m, d] = datePart.split(':').map((v) => Number(v));
          const [hh, mm, ss] = timePart.split(':').map((v) => Number(v));
          if ([y, m, d, hh, mm].every((v) => !Number.isNaN(v))) {
            const exifDate = new Date(y || 0, (m || 1) - 1, d || 1, hh || 0, mm || 0, ss || 0);
            const Y = exifDate.getFullYear();
            const M = String(exifDate.getMonth() + 1).padStart(2, '0');
            const D = String(exifDate.getDate()).padStart(2, '0');
            const H = String(exifDate.getHours()).padStart(2, '0');
            const Min = String(exifDate.getMinutes()).padStart(2, '0');
            const S = String(exifDate.getSeconds()).padStart(2, '0');
            stamp = `${Y}-${M}-${D}_${H}-${Min}-${S}`;
          }
        }
      }
      if (!stamp) {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        stamp = `${y}-${m}-${d}_${hh}-${mm}-${ss}`;
      }
      setCaptureStamp(stamp);
    }
  };

  const handleDownloadImage = async () => {
    alert('Downloading image...');
  };

  const handleClearImage = () => {
    setImageUri(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SnapDate</Text>
      
      <TouchableOpacity
        style={styles.imageTap}
        onPress={handlePickImage}
        activeOpacity={0.85}
      >
        <View style={styles.imageContainer}>
          <ViewShot
            ref={viewShotRef}
            style={{ flex: 1 }}
            options={{ format: 'png', quality: 1 }}
          >
            {imageUri ? (
              <>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.image}
                />
                {/* Timestamp overlay removed */}
              </>
            ) : (
              <Text style={styles.uploadPrompt}>Tap to upload image</Text>
            )}
          </ViewShot>
          {imageUri && (
            <TouchableOpacity style={styles.closeButton} onPress={handleClearImage}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.pickButton}
          onPress={handlePickImage}
        >
          <Text style={styles.buttonText}>1. Pick Image</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleDownloadImage}
        >
          <Text style={styles.buttonText}>2. Download Image</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 20,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 20,
  },
  imageTap: {
    width: '100%',
    marginBottom: 20,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 9 / 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  timestampOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  timestampText: {
    color: '#ff3333',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  uploadPrompt: {
    color: '#888',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  pickButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
