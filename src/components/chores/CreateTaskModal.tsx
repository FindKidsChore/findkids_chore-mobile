import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Modal, 
  TextInput, Switch, ScrollView 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import { Typography } from '../../constants/Typography';
import { Colors } from '../../constants/Colors';
import { useChoreControllerCreateChore } from '../../api/chores-management/chores-management';
import { useFamilyControllerGetFamilyDetails } from '../../api/family-management/family-management';
import * as Haptics from 'expo-haptics';
import { APP_ROLES } from '../../store/useAuthStore';

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreateTaskModal({ visible, onClose, onSuccess }: CreateTaskModalProps) {
  const [taskName, setTaskName] = useState('');
  const [notes, setNotes] = useState('');
  const [points, setPoints] = useState(0);
  const [hasTime, setHasTime] = useState(false);
  const [requirePhoto, setRequirePhoto] = useState(true);

  const { data: family } = useFamilyControllerGetFamilyDetails();
  const createMutation = useChoreControllerCreateChore();
  const insets = useSafeAreaInsets();

  const kids = family?.members?.filter(m => m.role === APP_ROLES.KID) || [];
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  React.useEffect(() => {
    if (kids.length > 0 && !selectedKidId) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids]);

  const handleIncrementPoints = () => setPoints(p => p + 1);
  const handleDecrementPoints = () => setPoints(p => (p > 0 ? p - 1 : 0));

  const handleCreate = () => {
    if (!taskName || !selectedKidId || points <= 0) {
      alert("Vui lòng nhập tên, chọn bé và thiết lập số sao > 0");
      return;
    }
    
    createMutation.mutate({
      data: {
        title: taskName,
        kidId: selectedKidId,
        starsReward: points,
        dueDate: new Date().toISOString(),
        requireProof: requirePhoto,
        description: notes,
      }
    }, {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
        setTaskName('');
        setNotes('');
        setPoints(0);
        if (onSuccess) onSuccess();
      },
      onError: (err) => {
        alert("Có lỗi xảy ra khi tạo nhiệm vụ");
        console.error(err);
      }
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={[styles.modalHeader, { paddingTop: Math.max(insets.top, 16) }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Text style={styles.cancelText}>Hủy</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Nhiệm vụ mới</Text>
          <TouchableOpacity style={styles.headerBtn} disabled={!taskName || createMutation.isPending} onPress={handleCreate}>
            <Text style={[styles.addText, taskName ? styles.addTextActive : {}]}>
              {createMutation.isPending ? "Đang tạo..." : "Thêm"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Icon Selection */}
          <View style={styles.iconSelection}>
            <View style={styles.iconCircle}>
              <Ionicons name="shirt" size={40} color={Colors.parent.secondary} />
              <TouchableOpacity style={styles.editIconBadge}>
                <MaterialIcons name="edit" size={14} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Input Group 1 */}
          <View style={styles.inputGroup}>
            {/* Chọn bé */}
            {kids.length > 0 && (
              <>
                <View style={styles.inputRow}>
                  <Text style={styles.rowLabel}>Giao cho</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
                    {kids.map(kid => (
                      <TouchableOpacity 
                        key={kid.id} 
                        onPress={() => setSelectedKidId(kid.id)}
                        style={[styles.grayPill, selectedKidId === kid.id && { backgroundColor: Colors.parent.primary }]}
                      >
                        <Text style={[styles.grayPillText, selectedKidId === kid.id && { color: '#FFF' }]}>{kid.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <View style={styles.divider} />
              </>
            )}
            
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                placeholder="Tên nhiệm vụ"
                placeholderTextColor={Colors.parent.textMuted}
                value={taskName}
                onChangeText={setTaskName}
              />
              <TouchableOpacity style={styles.templateBtn}>
                <Ionicons name="search" size={16} color="#F59E0B" />
                <Text style={styles.templateText}>Mẫu</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                placeholder="Ghi chú"
                placeholderTextColor={Colors.parent.textMuted}
                value={notes}
                onChangeText={setNotes}
              />
            </View>
          </View>

          {/* Points Section */}
          <Text style={styles.sectionLabel}>SỐ SAO NHẬN ĐƯỢC MỖI LẦN HOÀN THÀNH</Text>
          <View style={styles.pointsRow}>
            <TouchableOpacity style={styles.pointBtn} onPress={handleDecrementPoints}>
              <Feather name="minus" size={24} color={Colors.parent.textMuted} />
            </TouchableOpacity>
            
            <View style={styles.pointValueBox}>
              <Text style={styles.pointValue}>{points}</Text>
              <Ionicons name="star" size={20} color={Colors.parent.warning} />
            </View>

            <TouchableOpacity style={styles.pointBtn} onPress={handleIncrementPoints}>
              <Feather name="plus" size={24} color={Colors.parent.success} />
            </TouchableOpacity>
          </View>

          {/* Date & Repeat */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>Ngày bắt đầu</Text>
              <View style={styles.grayPill}>
                <Text style={styles.grayPillText}>Hôm nay</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>Lặp lại</Text>
              <View style={styles.valueWithIcon}>
                <Text style={styles.valueText}>Mỗi ngày</Text>
                <Ionicons name="chevron-expand" size={16} color={Colors.parent.textMuted} />
              </View>
            </View>
          </View>

          {/* Time Settings */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>Thời gian trong ngày</Text>
              <View style={styles.valueWithIcon}>
                <Text style={styles.valueText}>Bất cứ lúc nào</Text>
                <Ionicons name="chevron-expand" size={16} color={Colors.parent.textMuted} />
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>Thời gian</Text>
              <Switch
                value={hasTime}
                onValueChange={setHasTime}
                trackColor={{ false: '#E2E8F0', true: Colors.parent.success }}
                thumbColor="#FFF"
                ios_backgroundColor="#E2E8F0"
              />
            </View>
          </View>
          <Text style={styles.hintText}>Đặt thời gian để nhắc nhở bé khi đến hạn</Text>

          {/* Verification Settings */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>Ảnh xác minh</Text>
              <Switch
                value={requirePhoto}
                onValueChange={setRequirePhoto}
                trackColor={{ false: '#E2E8F0', true: Colors.parent.success }}
                thumbColor="#FFF"
                ios_backgroundColor="#E2E8F0"
              />
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Lighter gray for background
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#F3F4F6',
  },
  headerBtn: {
    padding: 8,
    minWidth: 60,
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: '#F59E0B', // Orange
  },
  addText: {
    ...Typography.bodyLarge,
    color: '#9CA3AF',
    fontWeight: 'bold',
    textAlign: 'right',
  },
  addTextActive: {
    color: '#F59E0B',
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 18,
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
    marginVertical: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#84CC16', // Lime green
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingHorizontal: 16,
    height: 56,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 16,
  },
  textInput: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    height: '100%',
  },
  templateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  templateText: {
    ...Typography.bodySmall,
    color: '#F59E0B',
    fontWeight: '500',
  },

  sectionLabel: {
    ...Typography.bodySmall,
    color: '#9CA3AF',
    marginBottom: 8,
    marginLeft: 8,
    textTransform: 'uppercase',
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  pointBtn: {
    backgroundColor: '#FFF',
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointValueBox: {
    flex: 1,
    backgroundColor: '#FFF',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pointValue: {
    ...Typography.h2,
    color: Colors.parent.text,
  },

  rowLabel: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
  },
  grayPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  grayPillText: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
  },
  valueWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  valueText: {
    ...Typography.bodyMedium,
    color: '#9CA3AF',
  },
  hintText: {
    ...Typography.bodySmall,
    color: '#9CA3AF',
    marginLeft: 8,
    marginTop: -8,
    marginBottom: 16,
  }
});
