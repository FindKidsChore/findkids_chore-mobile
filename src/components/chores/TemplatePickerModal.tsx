import { useTranslation } from "../../i18n/useTranslation";
import { catalogTitle } from "../../i18n/catalog";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import * as Haptics from "expo-haptics";
import { ChoreTemplate, toChoreTemplate } from "../../constants/ChoreTemplate";
import { useChoreControllerGetTemplates } from "../../api/chores-management/chores-management";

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
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    data: templates,
    isLoading,
    isError,
    refetch,
  } = useChoreControllerGetTemplates({
    query: { enabled: visible, staleTime: 5 * 60 * 1000 },
  });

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
            <Text style={styles.backText}>{t("common.back")}</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{t("chores.templates")}</Text>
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
          {isLoading && (
            <ActivityIndicator
              color={Colors.parent.secondary}
              accessibilityLabel={t("chores.loadingTemplates")}
            />
          )}
          {isError && !templates?.length && (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>{t("chores.templatesError")}</Text>
              <TouchableOpacity
                onPress={() => void refetch()}
                accessibilityRole="button"
                accessibilityLabel={t("chores.retryTemplates")}
              >
                <Text style={styles.retryText}>{t("common.retry")}</Text>
              </TouchableOpacity>
            </View>
          )}
          {!isLoading && !isError && templates?.length === 0 && (
            <Text style={styles.stateText}>{t("chores.noTemplates")}</Text>
          )}
          {templates?.map(toChoreTemplate).map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateRow}
              onPress={() => handleSelect(template)}
              accessibilityRole="button"
              accessibilityLabel={t("chores.templateLabel", {
                name: catalogTitle(language, template.id, template.name),
                stars: template.points,
              })}
            >
              <View style={styles.iconCircle}>
                <Image
                  source={{ uri: template.iconUrl }}
                  style={styles.templateIcon}
                />
              </View>
              <Text style={styles.templateName}>
                {catalogTitle(language, template.id, template.name)}
              </Text>
              {template.aiChoreType && (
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
  stateContainer: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 12,
  },
  stateText: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
  },
  retryText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
    fontWeight: "600",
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
