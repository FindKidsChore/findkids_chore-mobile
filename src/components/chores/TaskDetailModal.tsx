import { useTranslation } from "../../i18n/useTranslation";
import { assignedChoreTitle } from "../../i18n/catalog";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  ScrollView,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface TaskDetailModalProps {
  visible: boolean;
  chore: any | null;
  role: "KID" | "PARENT";
  onClose: () => void;
  onComplete?: () => void;
  onApprove?: () => void;
  onConfirmCompletion?: () => void;
  onEdit?: () => void;
  onDismiss?: () => void;
  onReject?: (feedback?: string) => void;
  isProcessing?: boolean;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  visible,
  chore,
  role,
  onClose,
  onComplete,
  onApprove,
  onConfirmCompletion,
  onEdit,
  onDismiss,
  onReject,
  isProcessing = false,
}) => {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");

  useEffect(() => {
    setShowRejectInput(false);
    setFeedbackText("");
  }, [visible, chore?.id]);

  if (!chore) return null;

  const isWaitingApproval =
    chore.status === "WAITING_APPROVAL" || chore.status === "SUBMITTED";
  const isApproved = chore.status === "APPROVED";
  const isRejected = chore.status === "REJECTED";

  const timeLabelMap: Record<string, string> = {
    MORNING: "Buổi sáng",
    AFTERNOON: "Buổi chiều",
    EVENING: "Buổi tối",
    ANYTIME: "Bất cứ lúc nào",
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onDismiss={onDismiss}
      onRequestClose={() => {
        Keyboard.dismiss();
        onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.modalContainer}>
          {/* Header Bar */}
          <View
            style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}
          >
            <Text style={styles.headerTitle}>{t("chores.detail")}</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                Keyboard.dismiss();
                onClose();
              }}
              disabled={isProcessing}
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: Math.max(insets.bottom + 16, 24) },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
          >
            {/* Rejected Warning Banner */}
            {isRejected && (
              <View style={styles.rejectBanner}>
                <View style={styles.rejectHeader}>
                  <Ionicons
                    name="alert-circle"
                    size={20}
                    color="#DC2626"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.rejectTitle}>
                    {t("chores.parentRedo")}
                  </Text>
                </View>
                <Text style={styles.rejectMessage}>
                  {chore.parentFeedback || t("chores.tryCarefully")}
                </Text>
              </View>
            )}

            {/* Compact the task identity while the feedback form is open. */}
            <View
              style={[
                styles.avatarSection,
                showRejectInput && styles.avatarSectionCompact,
              ]}
            >
              <View style={styles.avatarCircle}>
                {chore.imageUrl ? (
                  <Image
                    source={{ uri: chore.imageUrl }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons
                    name="star"
                    size={44}
                    color={Colors.parent.primary}
                  />
                )}
              </View>
              {/* Star Badge Floating Pill */}
              <View style={styles.starBadgePill}>
                <Text style={styles.starText}>{chore.starsReward} </Text>
                <Ionicons
                  name="star"
                  size={18}
                  color={Colors.parent.secondary}
                />
              </View>
            </View>

            {/* Title & Description */}
            <Text
              style={[styles.title, showRejectInput && styles.titleCompact]}
            >
              {assignedChoreTitle(language, chore)}
            </Text>
            {/* {!!chore.aiFeedback && (
              <Text style={styles.description}>
                AI (lượt {chore.aiAttemptCount}/3): {chore.aiFeedback}
              </Text>
            )} */}
            {/* {!!chore.description && (
              <Text style={styles.description}>{chore.description}</Text>
            )} */}

            {/* Simple Info Pills Row */}
            {!showRejectInput && (
              <View style={styles.infoRow}>
                <View style={styles.infoCard}>
                  <Ionicons name="time-outline" size={18} color="#64748B" />
                  <Text style={styles.infoValue}>
                    {timeLabelMap[chore.timeOfDay] || t("chores.anytimeLabel")}
                  </Text>
                </View>

                <View style={styles.infoCard}>
                  <Ionicons
                    name="camera-outline"
                    size={18}
                    color={chore.requireProof ? "#3B82F6" : "#64748B"}
                  />
                  <Text style={styles.infoValue}>
                    {chore.requireProof
                      ? t("chores.photoNeeded")
                      : t("chores.photoNotNeeded")}
                  </Text>
                </View>
              </View>
            )}

            {/* Proof Image Preview if submitted */}
            {chore.proofImageUrl ? (
              <View style={styles.proofContainer}>
                <Text style={styles.proofTitle}>
                  {t("chores.submittedProof")}
                </Text>
                <Image
                  source={{ uri: chore.proofImageUrl }}
                  style={styles.proofImage}
                  resizeMode="contain"
                />
              </View>
            ) : null}
          </ScrollView>

          {/* Keep feedback above the keyboard; the proof preview scrolls separately. */}
          {role === "PARENT" && isWaitingApproval && showRejectInput && (
            <ScrollView
              style={styles.rejectScroll}
              contentContainerStyle={[
                styles.rejectScrollContent,
                { paddingBottom: Math.max(insets.bottom, 20) },
              ]}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.rejectInputBox}>
                <View style={styles.rejectHeaderRow}>
                  <View style={styles.rejectIconBadge}>
                    <Ionicons name="alert-circle" size={20} color="#F43F5E" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rejectInputTitle}>
                      {t("chores.askRedo")}
                    </Text>
                    <Text style={styles.rejectInputSubtitle}>
                      {t("chores.noteHelp")}
                    </Text>
                  </View>
                </View>

                <TextInput
                  autoFocus
                  style={styles.rejectTextInput}
                  placeholder={t("chores.noteExample")}
                  placeholderTextColor="#94A3B8"
                  value={feedbackText}
                  onChangeText={setFeedbackText}
                  multiline
                  returnKeyType="done"
                  blurOnSubmit={true}
                  accessibilityLabel={t("chores.askRedo")}
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
                <View style={styles.rejectButtonsRow}>
                  <TouchableOpacity
                    style={styles.secondaryBtnSmall}
                    onPress={() => {
                      Keyboard.dismiss();
                      setShowRejectInput(false);
                    }}
                    disabled={isProcessing}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {t("common.back")}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmRejectBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      if (onReject) onReject(feedbackText);
                    }}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <>
                        <Ionicons
                          name="refresh-circle"
                          size={18}
                          color="#FFF"
                        />
                        <Text style={styles.confirmRejectText}>
                          {t("chores.confirmRedo")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          )}

          {/* Action buttons are replaced by the feedback form while rejecting. */}
          {!showRejectInput && (
            <View
              style={[
                styles.footer,
                { paddingBottom: Math.max(insets.bottom, 20) },
              ]}
            >
              {/* KID ROLES */}
              {role === "KID" && (
                <>
                  {!isWaitingApproval && !isApproved && (
                    <TouchableOpacity
                      style={[
                        styles.primaryBtn,
                        { backgroundColor: Colors.parent.primary },
                      ]}
                      onPress={onComplete}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={20}
                            color="#FFF"
                            style={{ marginRight: 8 }}
                          />
                          <Text style={styles.primaryBtnText}>
                            {t("chores.complete")}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}

                  {(isWaitingApproval || isApproved) && (
                    <TouchableOpacity style={styles.disabledBtn} disabled>
                      <Text style={styles.disabledBtnText}>
                        {isApproved
                          ? t("chores.completedReward")
                          : t("chores.reviewPending")}
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              {/* PARENT ROLES */}
              {role === "PARENT" && isWaitingApproval && !showRejectInput && (
                <View style={styles.parentActionsRow}>
                  <TouchableOpacity
                    style={styles.rejectBtn}
                    onPress={() => {
                      setShowRejectInput(true);
                    }}
                    disabled={isProcessing}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={20}
                      color="#DC2626"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={styles.rejectBtnText}>
                      {t("chores.reject")}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.approveBtn}
                    onPress={onApprove}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <>
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#FFF"
                          style={{ marginRight: 4 }}
                        />
                        <Text style={styles.approveBtnText}>
                          {t("chores.approveNow")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {role === "PARENT" && !isWaitingApproval && (
                <>
                  {onConfirmCompletion && (
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={onConfirmCompletion}
                      disabled={isProcessing}
                    >
                      <Text style={styles.primaryBtnText}>
                        {t("chores.confirmCompletion")}
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      if (onEdit) onEdit();
                      else onClose();
                    }}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {t(onEdit ? "chores.edit" : "common.close")}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#FFF",
    minHeight: 0,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  header: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  contentScroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    padding: 20,
  },
  rejectBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  rejectHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  rejectTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#DC2626",
  },
  rejectMessage: {
    fontSize: 14,
    color: "#991B1B",
    lineHeight: 20,
  },
  avatarSection: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    marginTop: 8,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF",
    borderWidth: 3,
    borderColor: "#8CC63F",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  starBadgePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: -14,
    borderWidth: 2,
    borderColor: "#FFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  starText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#D97706",
    marginLeft: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 20,
  },
  titleCompact: {
    fontSize: 18,
    marginBottom: 12,
  },
  avatarSectionCompact: {
    display: "none",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 20,
  },
  infoCard: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#475569",
    marginTop: 6,
  },
  infoValue: {
    flexShrink: 1,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  proofContainer: {
    marginTop: 8,
  },
  proofTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
  },
  proofImage: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    overflow: "hidden",
  },
  footer: {
    gap: 12,
    flexShrink: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#FFF",
  },
  primaryBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8CC63F",
    borderRadius: 20,
    paddingVertical: 14,
    elevation: 4,
    shadowColor: "#8CC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
  },
  disabledBtn: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 20,
    paddingVertical: 14,
  },
  disabledBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748B",
  },
  parentActionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  rejectBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
    borderRadius: 20,
    paddingVertical: 14,
  },
  rejectBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#EF4444",
  },
  approveBtn: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8CC63F",
    borderRadius: 20,
    paddingVertical: 14,
  },
  approveBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
  },
  secondaryBtn: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    paddingVertical: 14,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#475569",
  },
  rejectInputBox: {
    width: "100%",
    backgroundColor: "#FFF5F5",
    borderRadius: 24,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#FECDD3",
    marginTop: 16,
    shadowColor: "#F43F5E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  rejectScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  rejectScrollContent: {
    paddingHorizontal: 20,
  },
  rejectHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  rejectIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFE4E6",
    justifyContent: "center",
    alignItems: "center",
  },
  rejectInputTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#E11D48",
  },
  rejectInputSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  rejectTextInput: {
    backgroundColor: "#FFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    minHeight: 74,
    maxHeight: 160,
    textAlignVertical: "top",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  rejectButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryBtnSmall: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    paddingVertical: 12,
  },
  confirmRejectBtn: {
    minHeight: 48,
    flex: 1.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F43F5E",
    borderRadius: 16,
    paddingVertical: 12,
    shadowColor: "#F43F5E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmRejectText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFF",
  },
});
