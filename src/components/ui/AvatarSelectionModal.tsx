import React from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, Image, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { HapticTouchableOpacity as TouchableOpacity } from './HapticTouchableOpacity';
import { Colors } from '../../constants/Colors';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';

interface AvatarSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  currentAvatar: string | null;
  onSelectAvatar: (uri: string) => void;
}

const PRESET_AVATARS = [
  'https://api.dicebear.com/7.x/adventurer/png?seed=Felix&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Aneka&backgroundColor=c0aede',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Mimi&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Buster&backgroundColor=d1d4f9',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Salem&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Sasha&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Oscar&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Zoe&backgroundColor=c0aede',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Max&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Lola&backgroundColor=d1d4f9',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Sam&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Mia&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Leo&backgroundColor=c0aede',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Luna&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Charlie&backgroundColor=d1d4f9',
];

const { width } = Dimensions.get('window');
const COLUMNS = 4;
const PADDING = 16 * 2;
const GAP = 16 * (COLUMNS - 1);
const ITEM_SIZE = (width - PADDING - GAP) / COLUMNS;

export function AvatarSelectionModal({ visible, onClose, currentAvatar, onSelectAvatar }: AvatarSelectionModalProps) {
  const insets = useSafeAreaInsets();

  const handleSelect = (uri: string) => {
    Haptics.selectionAsync();
    onSelectAvatar(uri);
    onClose();
  };

  const handleCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        handleSelect(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error taking photo', error);
    }
  };

  const handleLibrary = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        handleSelect(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error picking image', error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
          <View style={styles.headerBtnLeft} />
          <Text style={styles.headerTitle}>Chọn ảnh đại diện</Text>
          <TouchableOpacity onPress={onClose} style={styles.headerBtnRight}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Current Avatar */}
          <View style={styles.currentAvatarSection}>
            <View style={styles.currentAvatarWrapper}>
              {currentAvatar ? (
                <Image source={{ uri: currentAvatar }} style={styles.currentAvatarImg} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={40} color="#d1d1d6" />
                </View>
              )}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleCamera}>
              <View style={styles.actionIconWrapper}>
                <Ionicons name="camera" size={24} color="#64748B" />
              </View>
              <Text style={styles.actionBtnText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleLibrary}>
              <View style={styles.actionIconWrapper}>
                <Ionicons name="images" size={24} color="#64748B" />
              </View>
              <Text style={styles.actionBtnText}>Thư viện ảnh</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Preset Avatars Grid */}
          <View style={styles.grid}>
            {PRESET_AVATARS.map((uri, index) => (
              <TouchableOpacity 
                key={index} 
                style={[
                  styles.presetAvatarWrapper,
                  currentAvatar === uri && styles.presetAvatarSelected
                ]} 
                onPress={() => handleSelect(uri)}
              >
                <Image source={{ uri }} style={styles.presetAvatarImg} />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerBtnLeft: {
    flex: 1,
  },
  headerBtnRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  headerTitle: {
    flex: 2,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  currentAvatarSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  currentAvatarWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  currentAvatarImg: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  actionBtn: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: '45%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  actionIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  presetAvatarWrapper: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: ITEM_SIZE / 2,
    backgroundColor: '#F8FAFC',
    padding: 4,
  },
  presetAvatarSelected: {
    borderWidth: 2,
    borderColor: Colors.parent.primary,
  },
  presetAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: ITEM_SIZE / 2,
  },
});
