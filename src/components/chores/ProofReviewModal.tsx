import { useTranslation } from "../../i18n/useTranslation";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ProofReviewModalProps {
  visible: boolean;
  taskTitle: string;
  starsReward: number;
  proofUri: string | null;
  isSubmitting: boolean;
  progressLabel?: string;
  isAiReview?: boolean;
  aiAttemptCount?: number;
  problem?: string;
  onParentReview?: () => void;
  onRetake: () => void;
  canChooseFromLibrary?: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

export const ProofReviewModal: React.FC<ProofReviewModalProps> = ({
  visible,
  taskTitle,
  starsReward,
  proofUri,
  isSubmitting,
  isAiReview = false,
  aiAttemptCount = 0,
  problem,
  onParentReview,
  progressLabel,
  onRetake,
  canChooseFromLibrary = false,
  onSubmit,
  onClose,
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  if (!visible || !proofUri) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={isSubmitting ? undefined : onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.content,
            {
              paddingBottom: Math.max(insets.bottom + 16, 24),
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t("chores.confirmProof")}</Text>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSubmitting}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
              accessibilityState={{ disabled: isSubmitting }}
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.bodyContent}
          >
            {/* Task info */}
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle} numberOfLines={2}>
                {taskTitle}
              </Text>
              <View style={styles.rewardBadge}>
                <Text style={styles.rewardText}>{starsReward}</Text>
                <Ionicons
                  name="star"
                  size={16}
                  color={Colors.parent.secondary}
                />
              </View>
            </View>

            {isAiReview && (
              <Text style={styles.attemptText}>
                {t("chores.reviewAttempt")} {Math.min(aiAttemptCount + 1, 3)}/3
              </Text>
            )}

            {/* Image Preview Container */}
            <View
              style={[
                styles.imageContainer,
                { height: Math.min(width - 40, height * 0.36) },
              ]}
            >
              <Image
                source={{ uri: proofUri }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            </View>

            {/* Helper hint */}
            <Text
              style={[styles.hintText, !!problem && styles.problemText]}
              accessibilityLiveRegion="polite"
            >
              {isSubmitting
                ? progressLabel || t("common.loading")
                : problem || t("chores.proofClear")}
            </Text>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.retakeBtn}
              onPress={onRetake}
              disabled={isSubmitting}
              accessibilityRole="button"
            >
              <Ionicons
                name={
                  canChooseFromLibrary ? "images-outline" : "camera-reverse"
                }
                size={20}
                color="#475569"
              />
              <Text style={styles.retakeBtnText}>
                {t(
                  canChooseFromLibrary
                    ? "chores.changeProofPhoto"
                    : "chores.retake",
                )}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                isSubmitting && styles.submitBtnDisabled,
              ]}
              onPress={onSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityState={{
                disabled: isSubmitting,
                busy: isSubmitting,
              }}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Ionicons name="send" size={18} color="#FFF" />
                  <Text style={styles.submitBtnText}>
                    {problem
                      ? t("common.retry")
                      : isAiReview
                        ? t("chores.review")
                        : t("chores.sendToParent")}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          {!!problem && onParentReview && (
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.parentReviewBtn}
              disabled={isSubmitting}
              onPress={onParentReview}
            >
              <Ionicons name="people-outline" size={20} color="#475569" />
              <Text style={styles.retakeBtnText}>
                {t("chores.sendToParent")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  content: {
    maxHeight: "94%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  header: {
    flexShrink: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerTitle: {
    flex: 1,
    marginRight: 12,
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
  },
  closeBtn: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 22,
  },
  body: {
    flexShrink: 1,
  },
  bodyContent: {
    paddingBottom: 12,
  },
  taskInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
    flex: 1,
    marginRight: 8,
  },
  rewardBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.parent.secondary,
  },
  attemptText: {
    color: "#8B5CF6",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  imageContainer: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#F1F5F9",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  hintText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
  problemText: {
    color: "#9A3412",
    backgroundColor: "#FFF7ED",
    textAlign: "left",
    borderRadius: 12,
    padding: 12,
  },
  actions: {
    flexShrink: 0,
    flexDirection: "row",
    gap: 12,
  },
  retakeBtn: {
    minHeight: 52,
    paddingHorizontal: 10,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    gap: 6,
  },
  retakeBtnText: {
    flexShrink: 1,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
    color: "#475569",
  },
  submitBtn: {
    minHeight: 52,
    paddingHorizontal: 10,
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    backgroundColor: Colors.parent.primary,
    borderRadius: 14,
    gap: 8,
    shadowColor: Colors.parent.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    flexShrink: 1,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  parentReviewBtn: {
    minHeight: 48,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
  },
});
