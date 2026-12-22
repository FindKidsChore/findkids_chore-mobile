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
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { ChoreTimeHelp } from "./DeadlineSettings";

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
  onReject?: (feedback?: string, retryDueDate?: string) => void;
  onExtendDeadline?: (retryDueDate: string) => void;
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
  onExtendDeadline,
  isProcessing = false,
}) => {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [retryDeadline, setRetryDeadline] = useState<Date | null>(null);
  const [deadlinePicker, setDeadlinePicker] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const vi = language === "vi";
  const validRetry = (date: Date) => {
    const hour = new Date(date.getTime() + 7 * 3600000).getUTCHours();
    return date.getTime() >= Date.now() + 30 * 60000 && hour >= 8 && hour < 21;
  };

  useEffect(() => {
    setShowRejectInput(false);
    setFeedbackText("");
    setRetryDeadline(null);
    setDeadlinePicker(false);
    setNotesExpanded(false);
  }, [visible, chore?.id]);

  if (!chore) return null;

  const isWaitingApproval =
    chore.status === "WAITING_APPROVAL" || chore.status === "SUBMITTED";
  const isApproved = chore.status === "APPROVED";
  const isExpired = chore.status === "EXPIRED";
  const isRejected = chore.status === "REJECTED";

  const timeLabelMap: Record<string, string> = {
    MORNING: vi ? "Buổi sáng" : "Morning",
    AFTERNOON: vi ? "Buổi chiều" : "Afternoon",
    EVENING: vi ? "Buổi tối" : "Evening",
    ANYTIME: vi ? "Bất cứ lúc nào" : "Anytime",
  };
  const formatDate = (value: string | undefined, timeOnly = false) => {
    if (!value || !Number.isFinite(new Date(value).getTime())) return "—";
    return new Date(value).toLocaleString(vi ? "vi-VN" : "en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      ...(!timeOnly
        ? {
            day: "2-digit" as const,
            month: "2-digit" as const,
            year: "numeric" as const,
          }
        : {}),
    });
  };
  const statusLabel = isApproved
    ? vi
      ? "Đã hoàn thành"
      : "Completed"
    : isWaitingApproval
      ? vi
        ? "Chờ duyệt"
        : "Awaiting review"
      : isRejected
        ? vi
          ? "Cần làm lại"
          : "Needs another try"
        : isExpired
          ? vi
            ? "Đã hết hạn"
            : "Expired"
          : vi
            ? "Chờ thực hiện"
            : "To do";
  const notes =
    typeof chore.description === "string" ? chore.description.trim() : "";
  const longNotes = notes.length > 140 || notes.split("\n").length > 3;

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
            <Text style={styles.headerTitle}>
              {showRejectInput
                ? vi
                  ? "Yêu cầu làm lại"
                  : "Request a redo"
                : t("chores.detail")}
            </Text>
            <TouchableOpacity
              haptic={false}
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
            {!showRejectInput && (
              <>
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
                {!showRejectInput && (
                  <View
                    style={[
                      styles.statusBadge,
                      (isExpired || isRejected) && styles.statusBadgeTinted,
                      isExpired && {
                        backgroundColor: Colors.choreStatus.expired.background,
                      },
                      isRejected && {
                        backgroundColor: Colors.choreStatus.rejected.background,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: isExpired
                            ? Colors.choreStatus.expired.text
                            : isRejected
                              ? Colors.choreStatus.rejected.text
                              : isApproved
                                ? "#65A30D"
                                : "#3B82F6",
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        isExpired && { color: Colors.choreStatus.expired.text },
                        isRejected && {
                          color: Colors.choreStatus.rejected.text,
                        },
                      ]}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                )}

                {/* Simple Info Pills Row */}
                {!showRejectInput && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoCard}>
                      <Ionicons name="time-outline" size={18} color="#64748B" />
                      <Text style={styles.infoValue}>
                        {timeLabelMap[chore.timeOfDay] ||
                          t("chores.anytimeLabel")}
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

                {!showRejectInput && (
                  <>
                    <View style={styles.detailCard}>
                      <View style={styles.cardHeading}>
                        <View style={styles.cardIcon}>
                          <Ionicons
                            name="calendar-outline"
                            size={20}
                            color="#65A30D"
                          />
                        </View>
                        <Text style={styles.cardTitle}>
                          {vi ? "Thời gian thực hiện" : "Schedule"}
                        </Text>
                      </View>
                      <Text style={styles.cardCaption}>
                        {vi ? "Giờ Việt Nam" : "Vietnam time"}
                      </Text>
                      <View style={styles.deadlineRow}>
                        <Text style={styles.rowLabel}>
                          {vi
                            ? chore.retryDueDate
                              ? "Hạn làm lại"
                              : "Hạn hoàn thành"
                            : chore.retryDueDate
                              ? "Redo deadline"
                              : "Deadline"}
                        </Text>
                        <Text style={styles.rowValue}>
                          {formatDate(chore.retryDueDate ?? chore.dueDate)}
                        </Text>
                      </View>
                      {role === "PARENT" && isRejected && onExtendDeadline && (
                        <TouchableOpacity
                          haptic={false}
                          accessibilityRole="button"
                          onPress={() => setDeadlinePicker(true)}
                          disabled={isProcessing}
                          style={styles.inlineAction}
                        >
                          <Ionicons
                            name="calendar-number-outline"
                            size={18}
                            color="#4D7C0F"
                          />
                          <Text style={styles.linkText}>
                            {vi
                              ? "Chọn hạn làm lại mới"
                              : "Choose a new redo deadline"}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {(chore.penaltyEnabled || isExpired) && !isApproved && (
                      <View style={styles.detailCard}>
                        <View style={styles.cardHeading}>
                          <View
                            style={[
                              styles.cardIcon,
                              { backgroundColor: "#FFF7ED" },
                            ]}
                          >
                            <Ionicons
                              name="notifications-outline"
                              size={20}
                              color="#D97706"
                            />
                          </View>
                          <Text style={styles.cardTitle}>
                            {vi ? "Nhắc nhở và sao" : "Reminders and stars"}
                          </Text>
                          <ChoreTimeHelp topic="penalty" />
                        </View>
                        {isExpired ? (
                          <Text style={styles.noteText}>
                            {vi
                              ? `Mức phạt: ${chore.penaltyPlanned ?? 0} sao · Đã trừ: ${chore.penaltyActual ?? 0} sao`
                              : `Planned: ${chore.penaltyPlanned ?? 0} stars · Deducted: ${chore.penaltyActual ?? 0} stars`}
                          </Text>
                        ) : (
                          <>
                            <View style={styles.reminderRow}>
                              <Text style={styles.rowLabel}>
                                {vi ? "Đã gửi nhắc nhở" : "Reminders sent"}
                              </Text>
                              <View style={styles.reminderProgress}>
                                {[1, 2, 3].map((step) => (
                                  <View
                                    key={step}
                                    style={[
                                      styles.progressDot,
                                      step <= (chore.reminderCount ?? 0) &&
                                        styles.progressDotFilled,
                                    ]}
                                  />
                                ))}
                                <Text style={styles.rowValue}>
                                  {chore.reminderCount ?? 0}/3
                                </Text>
                              </View>
                            </View>
                            {isWaitingApproval ? (
                              <Text style={styles.cardCaption}>
                                {vi
                                  ? "Tạm dừng trừ sao trong lúc chờ duyệt"
                                  : "Penalties paused while awaiting review"}
                              </Text>
                            ) : chore.penaltyEligibleAt ? (
                              <Text style={styles.cardCaption}>
                                {vi
                                  ? "Xét trừ sao sớm nhất: "
                                  : "Earliest penalty: "}
                                {formatDate(chore.penaltyEligibleAt)}
                              </Text>
                            ) : null}
                          </>
                        )}
                      </View>
                    )}

                    {!!notes && (
                      <View style={styles.detailCard}>
                        <View style={styles.cardHeading}>
                          <View style={styles.cardIcon}>
                            <Ionicons
                              name="document-text-outline"
                              size={20}
                              color="#65A30D"
                            />
                          </View>
                          <Text style={styles.cardTitle}>
                            {vi ? "Ghi chú của phụ huynh" : "Parent's note"}
                          </Text>
                        </View>
                        <Text
                          style={styles.noteText}
                          numberOfLines={notesExpanded ? undefined : 3}
                        >
                          {notes}
                        </Text>
                        {longNotes && (
                          <TouchableOpacity
                            haptic={false}
                            accessibilityRole="button"
                            accessibilityState={{ expanded: notesExpanded }}
                            onPress={() => setNotesExpanded(!notesExpanded)}
                            style={styles.inlineAction}
                          >
                            <Text style={styles.linkText}>
                              {notesExpanded
                                ? vi
                                  ? "Thu gọn"
                                  : "Show less"
                                : vi
                                  ? "Xem thêm"
                                  : "Read more"}
                            </Text>
                            <Ionicons
                              name={
                                notesExpanded ? "chevron-up" : "chevron-down"
                              }
                              size={16}
                              color="#4D7C0F"
                            />
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                  </>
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
              </>
            )}

            {/* Keep the form in one scroll area, with actions above the keyboard. */}
            {role === "PARENT" && isWaitingApproval && showRejectInput && (
              <View style={styles.redoForm}>
                <View style={styles.redoTaskSummary}>
                  <View style={styles.redoTaskIcon}>
                    {chore.imageUrl ? (
                      <Image
                        source={{ uri: chore.imageUrl }}
                        style={styles.avatarImage}
                      />
                    ) : (
                      <Ionicons
                        name="refresh-outline"
                        size={22}
                        color="#4D7C0F"
                      />
                    )}
                  </View>
                  <View style={styles.redoTaskCopy}>
                    <Text style={styles.redoTaskCaption}>
                      {vi ? "Nhiệm vụ cần làm lại" : "Task to try again"}
                    </Text>
                    <Text style={styles.redoTaskTitle}>
                      {assignedChoreTitle(language, chore)}
                    </Text>
                  </View>
                </View>

                <View style={styles.rejectInputBox}>
                  <View style={styles.rejectHeaderRow}>
                    <View style={styles.rejectIconBadge}>
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={20}
                        color="#4D7C0F"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rejectInputTitle}>
                        {vi ? "Góp ý cho bé" : "A little guidance"}
                      </Text>
                      <Text style={styles.rejectInputSubtitle}>
                        {vi
                          ? "Giúp con biết cần sửa ở đâu nhé."
                          : "Help your child see what to improve."}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.redoFieldHeading}>
                    <Text style={styles.redoFieldLabel}>
                      {vi ? "Lời nhắn cho bé" : "Message for your child"}
                    </Text>
                    <Text style={styles.redoOptional}>
                      {vi ? "Tuỳ chọn" : "Optional"}
                    </Text>
                  </View>
                  <TextInput
                    autoFocus
                    style={styles.rejectTextInput}
                    placeholder={t("chores.noteExample")}
                    placeholderTextColor="#94A3B8"
                    value={feedbackText}
                    onChangeText={setFeedbackText}
                    editable={!isProcessing}
                    multiline
                    returnKeyType="done"
                    blurOnSubmit={true}
                    accessibilityLabel={
                      vi ? "Lời nhắn cho bé" : "Message for your child"
                    }
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>

                <View style={styles.rejectInputBox}>
                  <View style={styles.redoFieldHeading}>
                    <Text style={styles.rejectInputTitle}>
                      {vi ? "Hạn làm lại" : "Redo deadline"}
                    </Text>
                    <Text style={styles.redoRequired}>
                      {vi ? "Bắt buộc" : "Required"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    haptic={false}
                    accessibilityRole="button"
                    disabled={isProcessing}
                    onPress={() => {
                      Keyboard.dismiss();
                      setDeadlinePicker(true);
                    }}
                    style={styles.redoDatePicker}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={22}
                      color="#4D7C0F"
                    />
                    <Text
                      style={[
                        styles.redoDateText,
                        !retryDeadline && styles.redoDatePlaceholder,
                      ]}
                    >
                      {retryDeadline
                        ? formatDate(retryDeadline.toISOString())
                        : vi
                          ? "Chọn ngày và giờ"
                          : "Choose date and time"}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                  <View style={styles.redoDeadlineHint}>
                    <Ionicons
                      name="information-circle-outline"
                      size={16}
                      color="#64748B"
                    />
                    <Text style={styles.redoHintText}>
                      {vi
                        ? "Ít nhất 30 phút từ bây giờ, trong 08:00–21:00 (giờ Việt Nam). Có thể chọn ngày hôm sau."
                        : "At least 30 minutes from now, within 08:00–21:00 (Vietnam time). Tomorrow is also available."}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {role === "PARENT" && isWaitingApproval && showRejectInput && (
            <View
              style={[
                styles.footer,
                { paddingBottom: Math.max(insets.bottom, 12) },
              ]}
            >
              <View style={styles.rejectButtonsRow}>
                <TouchableOpacity
                  haptic={false}
                  style={styles.secondaryBtnSmall}
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowRejectInput(false);
                  }}
                  disabled={isProcessing}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isProcessing }}
                >
                  <Text style={styles.redoBackText}>{t("common.back")}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.confirmRejectBtn,
                    isProcessing && styles.reviewBtnBusy,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: isProcessing,
                    busy: isProcessing,
                  }}
                  onPress={() => {
                    Keyboard.dismiss();
                    if (!retryDeadline || !validRetry(retryDeadline)) {
                      Alert.alert(
                        vi
                          ? "Hạn làm lại chưa hợp lệ"
                          : "Invalid redo deadline",
                      );
                      return;
                    }
                    if (onReject)
                      onReject(feedbackText, retryDeadline.toISOString());
                  }}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator color={Colors.parent.text} />
                  ) : (
                    <>
                      <Ionicons
                        name="paper-plane-outline"
                        size={18}
                        color={Colors.parent.text}
                      />
                      <Text style={styles.confirmRejectText}>
                        {vi ? "Gửi yêu cầu" : "Send request"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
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
                  {!isWaitingApproval && !isApproved && !isExpired && (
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
                    haptic={false}
                    style={[
                      styles.rejectBtn,
                      isProcessing && styles.reviewBtnBusy,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isProcessing }}
                    onPress={() => {
                      setShowRejectInput(true);
                    }}
                    disabled={isProcessing}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={20}
                      color="#B91C1C"
                    />
                    <Text style={styles.rejectBtnText}>
                      {t("chores.reject")}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.approveBtn,
                      isProcessing && styles.reviewBtnBusy,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled: isProcessing,
                      busy: isProcessing,
                    }}
                    onPress={onApprove}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <ActivityIndicator color={Colors.parent.text} />
                    ) : (
                      <>
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={20}
                          color={Colors.parent.text}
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
                    haptic={false}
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
        <DateTimePickerModal
          isVisible={deadlinePicker}
          mode="datetime"
          date={retryDeadline ?? new Date(Date.now() + 3600000)}
          minimumDate={new Date(Date.now() + 30 * 60000)}
          onCancel={() => setDeadlinePicker(false)}
          onConfirm={(date) => {
            setDeadlinePicker(false);
            if (!validRetry(date)) {
              Alert.alert(
                vi
                  ? "Chọn hạn ít nhất 30 phút sau, trong 08:00–21:00 giờ Việt Nam"
                  : "Choose at least 30 minutes ahead, within 08:00–21:00 Vietnam time",
              );
              return;
            }
            setRetryDeadline(date);
            if (!showRejectInput && isRejected)
              onExtendDeadline?.(date.toISOString());
          }}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  detailCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    marginBottom: 12,
  },
  cardHeading: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#F0F9E8",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: "#1E293B" },
  cardCaption: { fontSize: 12, lineHeight: 18, color: "#64748B", marginTop: 8 },
  deadlineRow: {
    gap: 6,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  rowLabel: { fontSize: 14, lineHeight: 20, color: "#64748B", flexShrink: 1 },
  rowValue: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    color: "#1E293B",
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
  },
  reminderProgress: { flexDirection: "row", alignItems: "center", gap: 6 },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E2E8F0",
  },
  progressDotFilled: { backgroundColor: "#F59E0B" },
  noteText: { fontSize: 14, lineHeight: 22, color: "#475569", marginTop: 12 },
  inlineAction: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  linkText: { fontSize: 14, fontWeight: "600", color: "#4D7C0F" },
  statusBadge: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusBadgeTinted: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontSize: 13, fontWeight: "600", color: "#64748B" },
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
    backgroundColor: "#F8FAFC",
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
    borderRadius: 16,
    paddingVertical: 14,
    elevation: 0,
    shadowColor: "#8CC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0,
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
    minHeight: 52,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  rejectBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#B91C1C",
  },
  approveBtn: {
    flex: 1.5,
    minHeight: 52,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8DC63F",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  approveBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.parent.text,
  },
  reviewBtnBusy: {
    opacity: 0.6,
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
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8EDF2",
  },
  redoForm: {
    gap: 16,
  },
  redoTaskSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 4,
  },
  redoTaskIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F0F9E8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  redoTaskCopy: { flex: 1, gap: 4 },
  redoTaskCaption: { fontSize: 12, lineHeight: 18, color: "#64748B" },
  redoTaskTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: Colors.parent.text,
  },
  redoFieldHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
  },
  redoFieldLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: "#334155",
  },
  redoOptional: { fontSize: 12, lineHeight: 18, color: "#64748B" },
  redoRequired: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "600",
    color: "#92400E",
    backgroundColor: "#FFFBEB",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  redoDatePicker: {
    minHeight: 56,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D9E8C9",
    backgroundColor: "#F7FBEF",
  },
  redoDateText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    color: Colors.parent.text,
  },
  redoDatePlaceholder: { color: "#4D7C0F" },
  redoDeadlineHint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 10,
  },
  redoHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
  },
  rejectHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  rejectIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F0F9E8",
    justifyContent: "center",
    alignItems: "center",
  },
  rejectInputTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: Colors.parent.text,
  },
  rejectInputSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 2,
  },
  rejectTextInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    lineHeight: 22,
    minHeight: 112,
    maxHeight: 160,
    textAlignVertical: "top",
  },
  rejectButtonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  secondaryBtnSmall: {
    minHeight: 52,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  redoBackText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#475569",
  },
  confirmRejectBtn: {
    minHeight: 52,
    flex: 1.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#8DC63F",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  confirmRejectText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.parent.text,
  },
});
