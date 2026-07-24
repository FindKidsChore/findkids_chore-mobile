import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Modal,
  TextInput, ScrollView, Image, Platform, Alert, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { HapticTouchableOpacity as TouchableOpacity } from './HapticTouchableOpacity';
import { Colors } from '../../constants/Colors';
import { useFamilyControllerCreateFamilyMember } from '../../api/family-management/family-management';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { IconPickerModal } from '../chores/IconPickerModal';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { MockAvatars } from '../../constants/MockAvatars';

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
  const [isIconPickerVisible, setIsIconPickerVisible] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const { mutate: createMember, isPending } = useFamilyControllerCreateFamilyMember({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: ['/api/v1/family'] });
        resetForm();
        onClose();
      },
      onError: (error: any) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Lỗi', error?.response?.data?.message || 'Có lỗi xảy ra khi tạo hồ sơ bé');
      }
    }
  });

  const resetForm = () => {
    setName('');
    setBirthday(null);
    setAvatarUrl(null);
  };

  const handleClose = () => {
    if (name || avatarUrl || birthday) {
      Alert.alert(
        "Hủy bỏ",
        "Bạn có chắc chắn muốn thoát? Các thay đổi sẽ không được lưu.",
        [
          { text: "Không", style: "cancel" },
          {
            text: "Thoát",
            style: "destructive",
            onPress: () => {
              resetForm();
              onClose();
            }
          }
        ]
      );
    } else {
      resetForm();
      onClose();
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
    
    // Note: avatarUrl is not sent yet because API CreateFamilyMemberDto does not support it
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
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
          <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
            <Text style={styles.cancelText}>Hủy</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hồ sơ bé mới</Text>
          <TouchableOpacity style={styles.headerBtn} disabled={!name || isPending} onPress={handleCreate}>
            <Text style={[styles.addText, name ? styles.addTextActive : {}]}>
              {isPending ? "Đang tạo..." : "Thêm"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.modalScroll} 
          contentContainerStyle={styles.modalContent} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
            {/* Icon Selection */}
            <View style={styles.iconSelection}>
              <TouchableOpacity style={styles.iconCircle} onPress={() => setIsIconPickerVisible(true)}>
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={{ width: 80, height: 80, borderRadius: 40, resizeMode: 'cover' }} />
                ) : (
                  <Ionicons name="person" size={40} color={Colors.parent.secondary} />
                )}
                <View style={styles.editIconBadge}>
                  <MaterialIcons name="edit" size={14} color="#FFF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Input Group */}
            <View style={styles.inputGroup}>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.textInput, { fontWeight: '500' }]}
                  placeholder="Tên của bé"
                  placeholderTextColor={Colors.parent.textMuted}
                  value={name}
                  onChangeText={setName}
                  returnKeyType="done"
                />
              </View>
              <View style={styles.divider} />
              <TouchableOpacity 
                style={styles.inputRow} 
                onPress={() => {
                  Keyboard.dismiss();
                  setTimeout(() => setDatePickerVisibility(true), 100);
                }}
              >
                <Text style={styles.rowLabel}>Ngày sinh</Text>
                <View style={styles.valueRow}>
                  <Text style={[styles.valueText, !birthday && { color: Colors.parent.textMuted }]}>
                    {birthday ? format(birthday, 'dd/MM/yyyy', { locale: vi }) : 'Chọn ngày sinh'}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color={Colors.parent.textMuted} />
                </View>
              </TouchableOpacity>
            </View>

        </ScrollView>
      </KeyboardAvoidingView>
      </Modal>

      <IconPickerModal
        visible={isIconPickerVisible}
        onClose={() => setIsIconPickerVisible(false)}
        selectedIconUrl={avatarUrl}
        onSelectIcon={setAvatarUrl}
        customIcons={MockAvatars}
      />
      
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirmDate}
        onCancel={() => setDatePickerVisibility(false)}
        maximumDate={new Date()}
        confirmTextIOS="Xác nhận"
        cancelTextIOS="Hủy"
        locale="vi-VN"
        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#F3F4F6',
  },
  headerBtn: {
    padding: 8,
    minWidth: 70,
  },
  cancelText: {
    fontSize: 17,
    color: Colors.parent.secondary,
  },
  addText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textAlign: 'right',
  },
  addTextActive: {
    color: Colors.parent.secondary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.parent.text,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  iconSelection: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.parent.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  inputGroup: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.parent.text,
    height: '100%',
  },
  rowLabel: {
    fontSize: 16,
    color: Colors.parent.text,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 16,
    color: Colors.parent.text,
    marginRight: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 16,
  },
});
