import { useTranslation } from "../../i18n/useTranslation";
import { catalogTitle } from "../../i18n/catalog";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Typography } from "../../constants/Typography";
import * as Haptics from "expo-haptics";

import type { RewardTemplate } from "../../constants/RewardTemplate";
import { useRewardTemplateControllerGetRewardTemplates } from "../../api/reward-templates/reward-templates";

interface CreateRewardModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectReward?: (reward: RewardTemplate) => void;
  onAddCustomReward?: () => void;
}

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 2; // 2 columns, padding 16*2 + gap 16 = 48

export function CreateRewardModal({
  visible,
  onClose,
  onSelectReward,
  onAddCustomReward,
}: CreateRewardModalProps) {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    data: templates,
    isLoading,
    isError,
    refetch,
  } = useRewardTemplateControllerGetRewardTemplates({
    query: { enabled: visible, staleTime: 5 * 60 * 1000 },
  });

  const handleSelect = (template: RewardTemplate) => {
    Haptics.selectionAsync();
    if (onSelectReward) {
      onSelectReward(template);
    }
    onClose();
  };

  const handleCustomReward = () => {
    if (onAddCustomReward) {
      onAddCustomReward();
    }
    onClose();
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
          <TouchableOpacity
            haptic={false}
            onPress={onClose}
            style={styles.headerBtnLeft}
          >
            <Text style={styles.cancelText}>{t("common.cancel")}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("rewards.new")}</Text>
          <View style={styles.headerBtnRight} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 16, 40) },
          ]}
        >
          {/* Custom Reward Button */}
          <TouchableOpacity
            haptic={false}
            style={styles.customBtn}
            onPress={handleCustomReward}
          >
            <View style={styles.customBtnContent}>
              <Text style={styles.customBtnText}>{t("rewards.custom")}</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>{t("rewards.heading")}</Text>

          {isLoading && (
            <ActivityIndicator
              color="#FF9800"
              accessibilityLabel={t("rewards.loadingTemplates")}
            />
          )}
          {isError && !templates?.length && (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>
                {t("rewards.templatesError")}
              </Text>
              <TouchableOpacity
                onPress={() => void refetch()}
                accessibilityRole="button"
                accessibilityLabel={t("rewards.retryTemplates")}
              >
                <Text style={styles.retryText}>{t("common.retry")}</Text>
              </TouchableOpacity>
            </View>
          )}
          {!isLoading && !isError && templates?.length === 0 && (
            <Text style={styles.stateText}>{t("rewards.noTemplates")}</Text>
          )}

          {/* Grid */}
          <View style={styles.grid}>
            {templates?.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() =>
                  handleSelect({
                    ...item,
                    name: catalogTitle(language, item.id, item.name),
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={t("rewards.templateLabel", {
                  name: catalogTitle(language, item.id, item.name),
                  stars: item.defaultPoints,
                })}
              >
                <Image
                  source={{ uri: item.iconUrl }}
                  style={styles.cardImage}
                />
                <Text style={styles.cardText} numberOfLines={1}>
                  {catalogTitle(language, item.id, item.name)}
                </Text>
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
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F8FAFC",
  },
  headerBtnLeft: {
    minWidth: 60,
    alignItems: "flex-start",
  },
  headerBtnRight: {
    minWidth: 60,
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: "#FF9800",
    fontFamily: "Roboto_400Regular",
  },
  headerTitle: {
    ...Typography.h3,
    color: "#000",
    fontWeight: "bold",
    fontSize: 18,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  customBtn: {
    backgroundColor: "#FFF",
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  customBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  customBtnText: {
    ...Typography.bodyLarge,
    color: "#FF9800",
    fontWeight: "bold",
  },
  sectionTitle: {
    ...Typography.bodySmall,
    color: "#94A3B8",
    fontWeight: "bold",
    marginBottom: 12,
    marginLeft: 4,
  },
  stateContainer: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 12,
  },
  stateText: {
    ...Typography.bodyMedium,
    color: "#64748B",
    textAlign: "center",
  },
  retryText: {
    ...Typography.bodyLarge,
    color: "#FF9800",
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: ITEM_WIDTH,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  cardImage: {
    width: 48,
    height: 48,
    marginBottom: 12,
  },
  cardText: {
    ...Typography.bodyMedium,
    color: "#1E293B",
    fontWeight: "700",
    textAlign: "center",
  },
});
