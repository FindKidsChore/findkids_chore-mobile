import { HapticTouchableOpacity as TouchableOpacity } from '../../../src/components/ui/HapticTouchableOpacity';
import { View, Text, StyleSheet, Modal, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '../../constants/Typography';
import { Colors } from '../../constants/Colors';
import * as Haptics from 'expo-haptics';

export interface ChoreTemplate {
  id: string;
  name: string;
  points: number;
  iconUrl: string;
}

const CHORE_TEMPLATES: ChoreTemplate[] = [
  { id: '1', name: 'Đánh răng', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/toothbrush.png' },
  { id: '2', name: 'Dọn giường', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/bed.png' },
  { id: '3', name: 'Dọn dẹp phòng', points: 2, iconUrl: 'https://img.icons8.com/color/96/000000/broom.png' },
  { id: '4', name: 'Đọc một cuốn sách', points: 3, iconUrl: 'https://img.icons8.com/color/96/000000/books.png' },
  { id: '5', name: 'Rửa mặt', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/soap.png' },
  { id: '6', name: 'Gấp quần áo', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/t-shirt.png' },
  { id: '7', name: 'Cất giày dép đúng chỗ', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/trainers.png' },
  { id: '8', name: 'Dọn bàn', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/desk.png' },
  { id: '9', name: 'Tắm', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/shower.png' },
  { id: '10', name: 'Cho thú cưng ăn', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/dog.png' },
  { id: '11', name: 'Làm bài tập về nhà', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/homework.png' },
  { id: '12', name: 'Rửa chén bát', points: 2, iconUrl: 'https://img.icons8.com/color/96/000000/washing-dishes.png' },
  { id: '13', name: 'Ăn sáng', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/apple.png' },
  { id: '14', name: 'Rửa tay', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/washing-hands.png' },
  { id: '15', name: 'Sắp xếp đồ chơi', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/toy-car.png' },
  { id: '16', name: 'Hút bụi sàn', points: 3, iconUrl: 'https://img.icons8.com/color/96/000000/vacuum-cleaner.png' },
  { id: '17', name: 'Dọn cơm', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/dining-room.png' },
  { id: '18', name: 'Tập thể dục buổi sáng', points: 3, iconUrl: 'https://img.icons8.com/color/96/000000/basketball.png' },
  { id: '19', name: 'Chơi với anh/chị/em', points: 5, iconUrl: 'https://img.icons8.com/color/96/000000/baby.png' },
  { id: '20', name: 'Giữ bàn học sạch sẽ', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/desk.png' },
  { id: '21', name: 'Mặc quần áo', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/jeans.png' },
  { id: '22', name: 'Lau bụi', points: 2, iconUrl: 'https://img.icons8.com/color/96/000000/broom.png' },
  { id: '23', name: 'Giặt quần áo', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/washing-machine.png' },
  { id: '24', name: 'Tưới cây', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/watering-can.png' },
  { id: '25', name: 'Đổ rác', points: 1, iconUrl: 'https://img.icons8.com/color/96/000000/trash.png' },
];

interface TemplatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (template: ChoreTemplate) => void;
}

export function TemplatePickerModal({ visible, onClose, onSelectTemplate }: TemplatePickerModalProps) {
  const insets = useSafeAreaInsets();

  const handleSelect = (template: ChoreTemplate) => {
    Haptics.selectionAsync();
    onSelectTemplate(template);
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
            <Ionicons name="chevron-back" size={24} color={Colors.parent.secondary} />
            <Text style={styles.backText}>Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Chọn Nhiệm Vụ Có Sẵn</Text>
          <View style={styles.headerRight} />
        </View>

        <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
          {CHORE_TEMPLATES.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateRow}
              onPress={() => handleSelect(template)}
            >
              <View style={styles.iconCircle}>
                <Image source={{ uri: template.iconUrl }} style={styles.templateIcon} />
              </View>
              <Text style={styles.templateName}>{template.name}</Text>
              <View style={styles.pointsBadge}>
                <Text style={styles.pointsText}>{template.points}</Text>
                <Ionicons name="star" size={16} color={Colors.parent.warning} />
              </View>
            </TouchableOpacity>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Light gray background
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    minWidth: 80,
    marginLeft: -8,
  },
  backText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary, // Orange
    fontFamily: 'Roboto_400Regular',
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 16,
    fontFamily: 'Roboto_700Bold',
  },
  headerRight: {
    minWidth: 80,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12, // Space between rows
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F9FAFB', // Very light gray border/bg
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  templateIcon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
  },
  templateName: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontFamily: 'Roboto_400Regular',
    fontSize: 16,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pointsText: {
    ...Typography.bodyLarge,
    color: Colors.parent.warning, // Orange text
    fontFamily: 'Roboto_700Bold',
  },
});
