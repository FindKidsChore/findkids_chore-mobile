import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, Image, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { HapticTouchableOpacity as TouchableOpacity } from './HapticTouchableOpacity';
import { Colors } from '../../constants/Colors';
import { PrimaryButton } from './PrimaryButton';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useFamilyControllerCreateFamilyMember } from '../../api/family-management/family-management';
import { useQueryClient } from '@tanstack/react-query';

interface CreateKidProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateKidProfileModal({ visible, onClose }: CreateKidProfileModalProps) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const { mutate: createMember, isPending } = useFamilyControllerCreateFamilyMember({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: ['/api/v1/family'] });
        handleClose();
      },
      onError: (error: any) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Lỗi', error?.response?.data?.message || 'Có lỗi xảy ra khi tạo hồ sơ bé');
      }
    }
  });

  const handleClose = () => {
    setName('');
    setBirthday(null);
    setAvatarUri(null);
    onClose();
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error picking image', error);
    }
  };

  const handleConfirmDate = (date: Date) => {
    setBirthday(date);
    setDatePickerVisibility(false);
  };

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên bé');
      return;
    }
    if (!birthday) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày sinh');
      return;
    }
    
    // Note: avatarUri is not sent yet because API CreateFamilyMemberDto does not support it
    createMember({
      data: {
        name: name.trim(),
        role: 'KID',
        birthday: birthday.toISOString(),
      }
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView 
          style={styles.container} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
            <TouchableOpacity onPress={handleClose} style={styles.headerBtnLeft}>
              <Text style={styles.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Hồ Sơ Bé Mới</Text>
            <View style={styles.headerBtnRight} />
          </View>

          <View style={styles.content}>
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <TouchableOpacity style={styles.avatarWrapper} onPress={handlePickImage} activeOpacity={0.8}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={40} color="#d1d1d6" />
                  </View>
                )}
                <View style={styles.editAvatarBtn}>
                  <Ionicons name="camera" size={14} color="#FFF" />
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarHint}>Thêm ảnh đại diện</Text>
            </View>

            {/* Input Form */}
            <View style={styles.formCard}>
              <View style={styles.inputRow}>
                <Text style={styles.label}>Tên của bé</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nhập tên"
                  placeholderTextColor="#C7C7CC"
                  value={name}
                  onChangeText={setName}
                  returnKeyType="done"
                />
              </View>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.inputRow} onPress={() => setDatePickerVisibility(true)}>
                <Text style={styles.label}>Ngày sinh</Text>
                <View style={styles.datePickerValueRow}>
                  <Text style={[styles.dateText, !birthday && { color: '#C7C7CC' }]}>
                    {birthday ? format(birthday, 'dd/MM/yyyy', { locale: vi }) : 'Chọn ngày sinh'}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <PrimaryButton 
              title={isPending ? "ĐANG TẠO..." : "TẠO HỒ SƠ"} 
              onPress={handleCreate}
              disabled={isPending}
            />
          </View>
          
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            onConfirm={handleConfirmDate}
            onCancel={() => setDatePickerVisibility(false)}
            maximumDate={new Date()}
            confirmTextIOS="Xác nhận"
            cancelTextIOS="Hủy"
            locale="vi-VN"
          />
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#F2F2F7',
  },
  headerBtnLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  headerBtnRight: {
    flex: 1,
  },
  cancelText: {
    fontSize: 17,
    color: Colors.parent.primary,
  },
  headerTitle: {
    flex: 2,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarWrapper: {
    position: 'relative',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.parent.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  avatarHint: {
    marginTop: 12,
    fontSize: 14,
    color: '#8E8E93',
  },
  formCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    minHeight: 52,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'right',
  },
  datePickerValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
    marginLeft: 16,
  },
  footer: {
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
  }
});
