import React, { useState, useEffect, useRef } from "react";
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
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";

interface TaskDetailModalProps {
  visible: boolean;
  chore: any | null;
  role: "KID" | "PARENT";
  onClose: () => void;
  onAccept?: () => void;
  onComplete?: () => void;
  onApprove?: () => void;
  onReject?: (feedback?: string) => void;
  isProcessing?: boolean;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  visible,
  chore,
  role,
  onClose,
  onAccept,
  onComplete,
  onApprove,
  onReject,
  isProcessing = false,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const textInputRef = useRef<TextInput>(null);
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");

  useEffect(() => {
    if (!visible) {
      setShowRejectInput(false);
      setFeedbackText("");
    }
  }, [visible, chore?.id]);

  useEffect(() => {
    if (showRejectInput) {
      const timer1 = setTimeout(() => {
        textInputRef.current?.focus();
      }, 50);
      const timer2 = setTimeout(() => {
        textInputRef.current?.focus();
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 250);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [showRejectInput]);

  if (!chore) return null;

  const isPending = chore.status === "PENDING";
  const isAcceptedOrInProgress =
    chore.status === "IN_PROGRESS" ||
    chore.status === "ACCEPTED" ||
    chore.status === "REJECTED";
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
      transparent
      animationType="slide"
      onRequestClose={() => {
        Keyboard.dismiss();
        onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContainer}>
          {/* Drag Handle Indicator */}
          <View style={styles.dragHandle} />

          {/* Header Bar */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Chi Tiết Nhiệm Vụ</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                Keyboard.dismiss();
                onClose();
              }}
              disabled={isProcessing}
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.contentScroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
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
                  <Text style={styles.rejectTitle}>Bố/mẹ yêu cầu làm lại</Text>
                </View>
                <Text style={styles.rejectMessage}>
                  {chore.parentFeedback ||
                    "Nhiệm vụ chưa đạt yêu cầu, con hãy làm cẩn thận hơn nhé!"}
                </Text>
              </View>
            )}

            {/* Chore Avatar / Icon Circle Header */}
            <View style={styles.avatarSection}>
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
            <Text style={styles.title}>{chore.title}</Text>
            {!!chore.description && (
              <Text style={styles.description}>{chore.description}</Text>
            )}

            {/* Simple Info Pills Row */}
            <View style={styles.infoRow}>
              <View style={styles.infoCard}>
                <Ionicons name="time-outline" size={18} color="#64748B" />
                <Text style={styles.infoValue}>
                  {timeLabelMap[chore.timeOfDay] || "Bất cứ lúc nào"}
                </Text>
              </View>

              <View style={styles.infoCard}>
                <Ionicons
                  name={
                    chore.requireProof
                      ? "camera-outline"
                      : "checkmark-circle-outline"
                  }
                  size={18}
                  color={chore.requireProof ? "#3B82F6" : "#8CC63F"}
                />
                <Text style={styles.infoValue}>
                  {chore.requireProof ? "Cần chụp ảnh" : "Không yêu cầu"}
                </Text>
              </View>
            </View>

            {/* Proof Image Preview if submitted */}
            {chore.proofImageUrl ? (
              <View style={styles.proofContainer}>
                <Text style={styles.proofTitle}>Ảnh minh chứng đã nộp:</Text>
                <Image
                  source={{ uri: chore.proofImageUrl }}
                  style={styles.proofImage}
                  resizeMode="cover"
                />
              </View>
            ) : null}

            {/* PARENT REJECT INPUT INSIDE SCROLLVIEW - GORGEOUS CANDY WARNING CARD */}
            {role === "PARENT" && isWaitingApproval && showRejectInput && (
              <View style={styles.rejectInputBox}>
                <View style={styles.rejectHeaderRow}>
                  <View style={styles.rejectIconBadge}>
                    <Ionicons name="alert-circle" size={20} color="#F43F5E" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rejectInputTitle}>
                      Yêu cầu bé làm lại nhiệm vụ
                    </Text>
                    <Text style={styles.rejectInputSubtitle}>
                      Ghi chú rõ ràng giúp con hiểu và hoàn thành tốt hơn nhé!
                    </Text>
                  </View>
                </View>

                <TextInput
                  ref={textInputRef}
                  autoFocus={true}
                  style={styles.rejectTextInput}
                  placeholder="VD: Con chụp ảnh mờ, chụp lại rõ hơn cho bố mẹ nhé!"
                  placeholderTextColor="#94A3B8"
                  value={feedbackText}
                  onChangeText={setFeedbackText}
                  multiline
                  returnKeyType="done"
                  blurOnSubmit={true}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    }, 200);
                  }}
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
                    <Text style={styles.secondaryBtnText}>Quay lại</Text>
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
                          Xác nhận làm lại
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Action Buttons Footer - Hidden when entering reject reason in scrollview */}
          {!showRejectInput && (
            <View style={styles.footer}>
              {/* KID ROLES */}
              {role === "KID" && (
                <>
                  {isPending && (
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={onAccept}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <Ionicons
                            name="rocket-outline"
                            size={20}
                            color="#FFF"
                            style={{ marginRight: 8 }}
                          />
                          <Text style={styles.primaryBtnText}>
                            Nhận nhiệm vụ
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}

                  {isAcceptedOrInProgress && (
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
                            Hoàn thành nhiệm vụ
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}

                  {(isWaitingApproval || isApproved) && (
                    <TouchableOpacity style={styles.disabledBtn} disabled>
                      <Text style={styles.disabledBtnText}>
                        {isApproved
                          ? "Đã hoàn thành và nhận thưởng 🎉"
                          : "Đang chờ duyệt"}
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
                      setTimeout(() => {
                        textInputRef.current?.focus();
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }, 150);
                    }}
                    disabled={isProcessing}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={20}
                      color="#DC2626"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={styles.rejectBtnText}>Từ chối</Text>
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
                        <Text style={styles.approveBtnText}>Duyệt ngay</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {role === "PARENT" && !isWaitingApproval && (
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => {
                    Keyboard.dismiss();
                    onClose();
                  }}
                >
                  <Text style={styles.secondaryBtnText}>Đóng</Text>
                </TouchableOpacity>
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
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    width: "100%",
    maxHeight: "85%",
    flexShrink: 1,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    paddingBottom: 24,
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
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
  },
  contentScroll: {
    maxHeight: 420,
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
    height: 180,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#FFF",
  },
  primaryBtn: {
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
    marginBottom: 24,
    shadowColor: "#F43F5E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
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
