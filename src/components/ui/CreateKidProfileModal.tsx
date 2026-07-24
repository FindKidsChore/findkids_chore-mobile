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

interface CreateKidProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const MOCK_AVATARS = [
  { id: 'av1', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Felix&backgroundColor=b6e3f4' },
  { id: 'av2', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Aneka&backgroundColor=c0aede' },
  { id: 'av3', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Mimi&backgroundColor=ffdfbf' },
  { id: 'av4', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Buster&backgroundColor=d1d4f9' },
  { id: 'av5', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Salem&backgroundColor=ffd5dc' },
  { id: 'av6', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Sasha&backgroundColor=b6e3f4' },
  { id: 'av7', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Oscar&backgroundColor=ffdfbf' },
  { id: 'av8', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Zoe&backgroundColor=c0aede' },
  { id: 'av9', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Max&backgroundColor=ffd5dc' },
  { id: 'av10', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Lola&backgroundColor=d1d4f9' },
  { id: 'av11', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Sam&backgroundColor=b6e3f4' },
  { id: 'av12', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Mia&backgroundColor=ffdfbf' },
  { id: 'av13', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Leo&backgroundColor=c0aede' },
  { id: 'av14', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Luna&backgroundColor=ffd5dc' },
  { id: 'av15', url: 'https://api.dicebear.com/7.x/adventurer/png?seed=Charlie&backgroundColor=d1d4f9' },
];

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
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
            <Text style={styles.cancelText}>Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hồ sơ bé mới</Text>
          <TouchableOpacity style={styles.headerBtn} disabled={!name || isPending} onPress={handleCreate}>
            <Text style={[styles.addText, name ? styles.addTextActive : {}]}>
              {isPending ? "Đang tạo..." : "Thêm"}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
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
              <TouchableOpacity style={styles.inputRow} onPress={() => setDatePickerVisibility(true)}>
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
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <IconPickerModal
        visible={isIconPickerVisible}
        onClose={() => setIsIconPickerVisible(false)}
        selectedIconUrl={avatarUrl}
        onSelectIcon={setAvatarUrl}
        customIcons={MOCK_AVATARS}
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
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.parent.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.parent.border,
  },
  headerBtn: {
    padding: 8,
    minWidth: 70,
  },
  cancelText: {
    fontSize: 17,
    color: Colors.parent.primary,
  },
  addText: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.parent.textMuted,
    textAlign: 'right',
  },
  addTextActive: {
    color: Colors.parent.primary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: 16,
    paddingBottom: 40,
  },
  iconSelection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: Colors.parent.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  inputGroup: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 24,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 17,
    color: '#000',
    height: '100%',
  },
  rowLabel: {
    fontSize: 17,
    color: '#000',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 17,
    color: '#000',
    marginRight: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.parent.border,
    marginLeft: 16,
  },
});
