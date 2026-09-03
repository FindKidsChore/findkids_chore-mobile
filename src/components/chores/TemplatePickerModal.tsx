import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import { View, Text, StyleSheet, Modal, ScrollView, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import * as Haptics from "expo-haptics";
import { CHORE_TEMPLATES, ChoreTemplate } from "../../constants/ChoreTemplate";

interface TemplatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (template: ChoreTemplate) => void;
}

export function TemplatePickerModal({
  visible,
  onClose,
  onSelectTemplate,
}: TemplatePickerModalProps) {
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
        <View
          style={[styles.modalHeader, { paddingTop: Math.max(insets.top, 16) }]}
        >
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Ionicons
              name="chevron-back"
              size={24}
              color={Colors.parent.secondary}
            />
            <Text style={styles.backText}>Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Chọn Nhiệm Vụ Có Sẵn</Text>
          <View style={styles.headerRight} />
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={[
            styles.modalContent,
            { paddingBottom: Math.max(insets.bottom + 16, 40) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {CHORE_TEMPLATES.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateRow}
              onPress={() => handleSelect(template)}
            >
              <View style={styles.iconCircle}>
                <Image
                  source={{ uri: template.iconUrl }}
                  style={styles.templateIcon}
                />
              </View>
              <Text style={styles.templateName}>{template.name}</Text>
              {template.isAiReviewable && (
                <View style={styles.aiBadge}>
                  <Ionicons name="sparkles" size={12} color="#8B5CF6" />
                  <Text style={styles.aiBadgeText}>AI</Text>
                </View>
              )}
              <View style={styles.pointsBadge}>
                <Text style={styles.pointsText}>{template.points}</Text>
                <Ionicons
                  name="star"
                  size={16}
                  color={Colors.parent.secondary}
                />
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
    backgroundColor: "#F3F4F6", // Light gray background
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F3F4F6",
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    minWidth: 80,
    marginLeft: -8,
  },
  backText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary, // Orange
    fontFamily: "Roboto_400Regular",
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 16,
    fontFamily: "Roboto_700Bold",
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
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F9FAFB", // Very light gray border/bg
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  templateIcon: {
    width: 32,
    height: 32,
    resizeMode: "contain",
  },
  templateName: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontFamily: "Roboto_400Regular",
    fontSize: 16,
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
    fontWeight: "bold",
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 8,
    gap: 2,
  },
  aiBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B5CF6",
  },
});
