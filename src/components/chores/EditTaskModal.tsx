import { useTranslation } from "../../i18n/useTranslation";
import { choreOptionLabel } from "../../i18n/choreOptions";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  Switch,
  ScrollView,
  Image,
  Platform,
  Alert,
  ActionSheetIOS,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { Feather, Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { IconPickerModal } from "./IconPickerModal";
import { DateRepeatSection } from "./DateRepeatSection";
import {
  clampDeadlineTime,
  normalizeStartDate,
  normalizeStartTime,
  isChorePeriodAvailable,
} from "../../utils/chore-deadline";
import {
  DeadlineSettings,
  ChoreTimeHelp,
  chooseChoreStartDate,
  choreDeadlineIso,
  validDeadlineTime,
} from "./DeadlineSettings";
import { DropdownMenu } from "../ui/DropdownMenu";
import { useChoreClock } from "../../hooks/use-chore-clock";
import { CalendarModal } from "../ui/CalendarModal";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import {
  useChoreControllerDeleteChore,
  useChoreControllerUpdateChore,
  getChoreControllerGetFamilyChoresQueryKey,
} from "../../api/chores-management/chores-management";
import { useFamilyControllerGetFamilyDetails } from "../../api/family-management/family-management";
import { APP_ROLES } from "../../store/useAuthStore";
import { KidSelector } from "./KidSelector";
import { ensureUploadedUrl } from "../../api/upload";
import type { AiChoreType } from "../../api/chores-management/schemas";
import {
  RecurringChoreScopeSheet,
  type RecurringChoreScope,
} from "./RecurringChoreScopeSheet";

export interface EditTaskModalProps {
  visible: boolean;
  onClose: () => void;
  task: any; // Task object from API
  initialKidId?: string | null;
  selectedDate: Date;
}

export function EditTaskModal({
  visible,
  onClose,
  task,
  initialKidId,
  selectedDate,
}: EditTaskModalProps) {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const updateMutation = useChoreControllerUpdateChore();
  const deleteMutation = useChoreControllerDeleteChore();

  const { data: family } = useFamilyControllerGetFamilyDetails();
  const kids =
    family?.members?.filter((m: any) => m.role === APP_ROLES.KID) || [];

  // Form State
  const [taskName, setTaskName] = useState("");
  const [notes, setNotes] = useState("");
  const [points, setPoints] = useState(1);
  const [selectedIconUrl, setSelectedIconUrl] = useState<string | null>(null);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  const [repeatType, setRepeatType] = useState("Một lần");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [timeOfDay, setTimeOfDay] = useState("Bất cứ lúc nào");
  const [isTimeEnabled, setIsTimeEnabled] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());

  const [requirePhoto, setRequirePhoto] = useState(false);
  const [penaltyEnabled, setPenaltyEnabled] = useState(false);
  const [deadlineTime, setDeadlineTime] = useState("");
  const [requireAI, setRequireAI] = useState(false);
  const [aiChoreType, setAiChoreType] = useState<AiChoreType | null>(null);

  // Modal Visibility States
  const [isIconPickerVisible, setIsIconPickerVisible] = useState(false);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [isRepeatMenuVisible, setIsRepeatMenuVisible] = useState(false);
  const [isTimeOfDayMenuVisible, setIsTimeOfDayMenuVisible] = useState(false);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const periodNow = useChoreClock(visible);
  const periodAvailable = isChorePeriodAvailable(
    startDate,
    timeOfDay,
    periodNow,
  );

  // Reverse mapping for days of week
  const REVERSE_DAY_MAPPING: Record<string, number> = {
    SUN: 0,
    MON: 1,
    TUE: 2,
    WED: 3,
    THU: 4,
    FRI: 5,
    SAT: 6,
  };

  // Sync with task prop when visible
  useEffect(() => {
    if (visible && task) {
      setTaskName(task.title || "");
      setNotes(task.description || "");
      setPenaltyEnabled(!!task.penaltyEnabled);
      setDeadlineTime(task.deadlineTime ?? "");
      setPoints(task.reward || task.starsReward || 1);
      setSelectedIconUrl(task.imageUrl || null);

      // Map repeatSchedule
      if (
        Array.isArray(task.repeatSchedule) &&
        task.repeatSchedule.length > 0
      ) {
        if (task.repeatSchedule.length === 7) {
          setRepeatType("Mỗi ngày");
          setSelectedDays([]);
        } else {
          setRepeatType("Ngày cụ thể");
          const dayIndexes = task.repeatSchedule
            .map((day: string) => REVERSE_DAY_MAPPING[day])
            .filter((idx: any) => idx !== undefined);
          setSelectedDays(dayIndexes);
        }
      } else {
        setRepeatType("Không");
        setSelectedDays([]);
      }

      // Map timeOfDay
      if (task.timeOfDay === "MORNING") setTimeOfDay("Buổi sáng");
      else if (task.timeOfDay === "AFTERNOON") setTimeOfDay("Buổi chiều");
      else if (task.timeOfDay === "EVENING") setTimeOfDay("Buổi tối");
      else setTimeOfDay("Bất cứ lúc nào");

      // Map startDate & alarmTime / selectedTime
      if (task.dueDate) {
        const d = new Date(task.dueDate);
        setStartDate(format(d, "yyyy-MM-dd"));
      } else {
        setStartDate(format(new Date(), "yyyy-MM-dd"));
      }

      if (task.alarmTime) {
        setIsTimeEnabled(true);
        const parts = task.alarmTime.split(":");
        if (parts.length === 2) {
          const h = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10);
          const t = new Date();
          if (!isNaN(h) && !isNaN(m)) {
            t.setHours(h, m, 0, 0);
            setSelectedTime(t);
          }
        }
      } else {
        setIsTimeEnabled(false);
        setSelectedTime(new Date());
      }

      setRequirePhoto(!!(task.requireProof ?? task.requireImageProof));
      setRequireAI(!!task.aiReview && !!task.aiChoreType);
      setAiChoreType(task.aiChoreType ?? null);

      if (task.assignedToId || task.kidId) {
        setSelectedKidId(task.assignedToId || task.kidId);
      } else if (initialKidId) {
        setSelectedKidId(initialKidId);
      } else if (kids.length > 0) {
        setSelectedKidId(kids[0].id);
      }
    }
  }, [visible, task]);

  const isCurrentTaskAiReviewable = aiChoreType !== null;

  React.useEffect(() => {
    if (!isCurrentTaskAiReviewable && requireAI) {
      setRequireAI(false);
    }
  }, [isCurrentTaskAiReviewable, requireAI]);

  // Initial values mapped from task prop for accurate change detection
  const initialTaskName = task?.title || "";
  const initialNotes = task?.description || "";
  const initialPoints = task?.reward || task?.starsReward || 1;
  const initialIconUrl = task?.imageUrl || null;
  const initialKidIdVal = task?.assignedToId || task?.kidId || null;
  const initialRequirePhoto = !!(task?.requireProof ?? task?.requireImageProof);
  const initialRequireAI = !!task?.aiReview;
  const initialIsTimeEnabled = !!task?.alarmTime;
  const initialAlarmTime = task?.alarmTime || "";

  const initialStartDate = task?.dueDate
    ? format(new Date(task.dueDate), "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  let initialTimeOfDay = "Bất cứ lúc nào";
  if (task?.timeOfDay === "MORNING") initialTimeOfDay = "Buổi sáng";
  else if (task?.timeOfDay === "AFTERNOON") initialTimeOfDay = "Buổi chiều";
  else if (task?.timeOfDay === "EVENING") initialTimeOfDay = "Buổi tối";

  let initialRepeatType = "Không";
  let initialDaysStr = "";
  if (Array.isArray(task?.repeatSchedule) && task.repeatSchedule.length > 0) {
    if (task.repeatSchedule.length === 7) {
      initialRepeatType = "Mỗi ngày";
    } else {
      initialRepeatType = "Ngày cụ thể";
      const dayIndexes = task.repeatSchedule
        .map((day: string) => REVERSE_DAY_MAPPING[day])
        .filter((idx: any) => idx !== undefined)
        .sort((a: number, b: number) => a - b);
      initialDaysStr = dayIndexes.join(",");
    }
  }

  const currentDaysStr = [...selectedDays].sort((a, b) => a - b).join(",");

  const currentAlarmTimeStr = isTimeEnabled
    ? `${String(selectedTime.getHours()).padStart(2, "0")}:${String(selectedTime.getMinutes()).padStart(2, "0")}`
    : "";

  const hasChanges =
    penaltyEnabled !== !!task?.penaltyEnabled ||
    deadlineTime !== (task?.deadlineTime ?? "") ||
    taskName !== initialTaskName ||
    notes !== initialNotes ||
    points !== initialPoints ||
    selectedIconUrl !== initialIconUrl ||
    selectedKidId !== initialKidIdVal ||
    requirePhoto !== initialRequirePhoto ||
    requireAI !== initialRequireAI ||
    aiChoreType !== (task?.aiChoreType ?? null) ||
    isTimeEnabled !== initialIsTimeEnabled ||
    startDate !== initialStartDate ||
    timeOfDay !== initialTimeOfDay ||
    repeatType !== initialRepeatType ||
    currentDaysStr !== initialDaysStr ||
    currentAlarmTimeStr !== initialAlarmTime;

  const handleClose = () => {
    if (hasChanges) {
      Alert.alert(t("chores.discard"), t("chores.discardConfirm"), [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("chores.discard"), style: "destructive", onPress: onClose },
      ]);
    } else {
      onClose();
    }
  };

  const [isUploading, setIsUploading] = useState(false);
  const [scopeAction, setScopeAction] = useState<"update" | "delete" | null>(
    null,
  );
  const isRecurring =
    !!task?.baseChoreId ||
    (Array.isArray(task?.repeatSchedule) && task.repeatSchedule.length > 0);
  const scopeParams = (scope: RecurringChoreScope) =>
    isRecurring
      ? { scope, targetDate: format(selectedDate, "yyyy-MM-dd") }
      : undefined;

  const handleUpdate = async (scope: RecurringChoreScope = "SINGLE") => {
    if (!taskName || !task?.id) return;
    if (!isChorePeriodAvailable(startDate, timeOfDay)) {
      Alert.alert(
        language === "vi" ? "Buổi đã kết thúc" : "Period ended",
        language === "vi"
          ? "Chọn buổi chưa qua hoặc đổi ngày bắt đầu."
          : "Choose an available period or another start date.",
      );
      return;
    }

    try {
      setIsUploading(true);
      const cdnIconUrl = await ensureUploadedUrl(selectedIconUrl, "chores", {
        category: "chore_icon",
        choreId: task.id,
      });

      // Map timeOfDay
      let timeOfDayEnum: "MORNING" | "AFTERNOON" | "EVENING" | "ANYTIME" =
        "ANYTIME";
      if (timeOfDay === "Buổi sáng") timeOfDayEnum = "MORNING";
      else if (timeOfDay === "Buổi chiều") timeOfDayEnum = "AFTERNOON";
      else if (timeOfDay === "Buổi tối") timeOfDayEnum = "EVENING";

      // Map alarmTime
      const alarmTimeStr = isTimeEnabled
        ? normalizeStartTime(
            timeOfDay,
            `${String(selectedTime.getHours()).padStart(2, "0")}:${String(selectedTime.getMinutes()).padStart(2, "0")}`,
          )
        : undefined;

      // Map repeatSchedule
      const DAY_MAPPING: Record<
        number,
        "SUN" | "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT"
      > = {
        0: "SUN",
        1: "MON",
        2: "TUE",
        3: "WED",
        4: "THU",
        5: "FRI",
        6: "SAT",
      };
      let mappedDays:
        ("SUN" | "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT")[] | undefined =
        undefined;
      if (
        repeatType === "Mỗi ngày" ||
        ((repeatType === "Ngày cụ thể" ||
          repeatType === "Vào những ngày cụ thể") &&
          selectedDays.length === 0)
      ) {
        mappedDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
      } else if (
        (repeatType === "Ngày cụ thể" ||
          repeatType === "Vào những ngày cụ thể") &&
        selectedDays.length > 0
      ) {
        mappedDays = selectedDays.map((d) => DAY_MAPPING[d]);
      }

      if (!isChorePeriodAvailable(startDate, timeOfDay)) {
        throw new Error(
          language === "vi"
            ? "Buổi đã kết thúc. Chọn buổi khác hoặc đổi ngày bắt đầu."
            : "The period has ended. Choose another period or start date.",
        );
      }
      updateMutation.mutate(
        {
          id: task.id,
          params: scopeParams(scope),
          data: {
            title: taskName.trim(),
            kidId: selectedKidId || undefined,
            starsReward: points,
            dueDate:
              task.status === "REJECTED"
                ? undefined
                : choreDeadlineIso(
                    startDate,
                    timeOfDay,
                    deadlineTime,
                    alarmTimeStr,
                  ),
            deadlineTime:
              clampDeadlineTime(timeOfDay, deadlineTime, alarmTimeStr) || null,
            penaltyEnabled,
            timeOfDay: timeOfDayEnum,
            alarmTime: alarmTimeStr ?? "",
            requireProof: requirePhoto,
            aiReview: requirePhoto && requireAI && !!aiChoreType,
            aiChoreType,
            description: notes.trim() || undefined,
            imageUrl: cdnIconUrl || undefined,
            repeatSchedule: mappedDays,
          },
        },
        {
          onSuccess: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            queryClient.invalidateQueries({
              queryKey: getChoreControllerGetFamilyChoresQueryKey(),
            });
            onClose();
          },
          onError: (err: any) => {
            Alert.alert(
              t("common.error"),
              err?.response?.data?.message || t("chores.updateError"),
            );
            console.error(err);
          },
        },
      );
    } catch (error: any) {
      Alert.alert(
        t("common.photoError"),
        error?.message || t("common.uploadError"),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = (scope: RecurringChoreScope = "SINGLE") => {
    if (!task?.id || deleteMutation.isPending) return;

    const targetDeleteId = task.id;

    const performDelete = () => {
      deleteMutation.mutate(
        { id: targetDeleteId, params: scopeParams(scope) },
        {
          onSuccess: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            queryClient.invalidateQueries({
              queryKey: getChoreControllerGetFamilyChoresQueryKey(),
            });
            onClose();
          },
          onError: () =>
            Alert.alert(t("common.error"), t("chores.deleteError")),
        },
      );
    };

    Alert.alert(
      t("chores.delete"),
      scope === "SINGLE"
        ? `Bạn có chắc muốn xóa nhiệm vụ ngày ${format(selectedDate, "dd/MM/yyyy")} không?`
        : scope === "ALL_FOLLOWING"
          ? `Bạn có chắc muốn xóa nhiệm vụ từ ngày ${format(selectedDate, "dd/MM/yyyy")} trở đi không?`
          : t("chores.deleteSeries"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: performDelete,
        },
      ],
    );
  };

  const requestScope = (action: "update" | "delete") => {
    if (isRecurring) {
      setScopeAction(action);
    } else if (action === "update") {
      void handleUpdate();
    } else {
      handleDelete();
    }
  };

  const onScopeSelected = (scope: RecurringChoreScope) => {
    const action = scopeAction;
    setScopeAction(null);
    if (action === "update") void handleUpdate(scope);
    if (action === "delete") handleDelete(scope);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.modalContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View
          style={[styles.modalHeader, { paddingTop: Math.max(insets.top, 16) }]}
        >
          <TouchableOpacity
            haptic={false}
            onPress={handleClose}
            style={styles.headerBtn}
          >
            <Text style={styles.cancelText}>{t("common.cancel")}</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{t("chores.edit")}</Text>
          <TouchableOpacity
            style={styles.headerBtn}
            disabled={
              !taskName ||
              !hasChanges ||
              !periodAvailable ||
              !validDeadlineTime(deadlineTime) ||
              updateMutation.isPending ||
              isUploading
            }
            onPress={() => requestScope("update")}
          >
            <Text
              style={[
                styles.addText,
                hasChanges &&
                periodAvailable &&
                !updateMutation.isPending &&
                !isUploading
                  ? styles.addTextActive
                  : {},
              ]}
            >
              {isUploading
                ? t("common.loading")
                : updateMutation.isPending
                  ? t("common.saving")
                  : t("common.save")}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={[
            styles.modalContent,
            { paddingBottom: Math.max(insets.bottom + 16, 40) },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
        >
          {/* Icon Selection */}
          <View style={styles.iconSelection}>
            <TouchableOpacity
              haptic={false}
              style={styles.iconCircle}
              onPress={() => setIsIconPickerVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={t("chores.changeTaskIcon")}
            >
              {selectedIconUrl ? (
                <Image
                  source={{ uri: selectedIconUrl }}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 40,
                    resizeMode: "cover",
                  }}
                />
              ) : (
                <Ionicons
                  name="shirt"
                  size={40}
                  color={Colors.parent.secondary}
                />
              )}
              <View style={styles.editIconBadge}>
                <Ionicons name="pencil" size={12} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Input Group 1 */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.textInput, { fontWeight: "500" }]}
                accessibilityLabel={t("chores.name")}
                placeholder={t("chores.name")}
                placeholderTextColor={Colors.parent.textMuted}
                value={taskName}
                onChangeText={(name) => {
                  setTaskName(name);
                  setAiChoreType(null);
                  setRequireAI(false);
                }}
                numberOfLines={1}
                multiline={false}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.textInput, styles.notesInput]}
                accessibilityLabel={t("chores.notes")}
                multiline
                placeholder={t("chores.notes")}
                placeholderTextColor={Colors.parent.textMuted}
                value={notes}
                onChangeText={setNotes}
              />
            </View>
            <KidSelector
              kids={kids}
              selectedKidId={selectedKidId}
              initialKidId={initialKidId}
              onSelectKid={setSelectedKidId}
            />
          </View>

          {/* Points Section */}
          <Text style={styles.sectionLabel}>{t("chores.starsAward")}</Text>
          <View style={styles.pointsRow}>
            <TouchableOpacity
              style={styles.pointBtn}
              onPress={() => setPoints(Math.max(1, points - 1))}
              accessibilityRole="button"
              accessibilityLabel={t("chores.decreaseStars")}
            >
              <Feather name="minus" size={24} color={Colors.parent.success} />
            </TouchableOpacity>

            <View style={styles.pointValueBox}>
              <Text style={styles.pointValue}>{points}</Text>
              <Ionicons name="star" size={24} color={Colors.parent.secondary} />
            </View>

            <TouchableOpacity
              style={styles.pointBtn}
              onPress={() => setPoints(Math.min(10, points + 1))}
              accessibilityRole="button"
              accessibilityLabel={t("chores.increaseStars")}
            >
              <Feather name="plus" size={24} color={Colors.parent.success} />
            </TouchableOpacity>
          </View>

          {/* Schedule Section */}
          <DateRepeatSection
            startDate={startDate}
            onPressStartDate={() => setIsCalendarVisible(true)}
            repeatType={repeatType}
            onPressRepeatType={() => setIsRepeatMenuVisible(true)}
            selectedDays={selectedDays}
            onToggleDay={(dayIndex) => {
              setSelectedDays((prev) =>
                prev.includes(dayIndex)
                  ? prev.filter((d) => d !== dayIndex)
                  : [...prev, dayIndex],
              );
            }}
          />

          {/* Time Section */}
          <View style={styles.inputGroup}>
            <TouchableOpacity
              haptic={false}
              style={styles.inputRow}
              onPress={() => setIsTimeOfDayMenuVisible(true)}
            >
              <Text style={styles.rowLabel}>{t("chores.timeOfDay")}</Text>
              <View style={styles.valueWithIcon}>
                <Text
                  style={[
                    styles.valueText,
                    !periodAvailable && { color: "#DC2626" },
                  ]}
                >
                  {choreOptionLabel(language, timeOfDay)}
                </Text>
                <Feather name="chevron-down" size={16} color="#9CA3AF" />
              </View>
            </TouchableOpacity>

            {!periodAvailable && (
              <Text
                accessibilityLiveRegion="polite"
                style={{
                  color: "#DC2626",
                  fontSize: 13,
                  paddingHorizontal: 16,
                  paddingBottom: 8,
                }}
              >
                {language === "vi"
                  ? "Buổi đã qua. Chọn buổi khác hoặc đổi ngày."
                  : "This period has ended. Choose another period or date."}
              </Text>
            )}
            {timeOfDay !== "Bất cứ lúc nào" && (
              <>
                <View style={styles.divider} />
                <View style={styles.inputRow}>
                  <View style={{ flex: 1 }}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Text style={styles.rowLabel}>
                        {language === "vi" ? "Giờ bắt đầu" : "Start time"}
                      </Text>
                      <ChoreTimeHelp topic="reminder" />
                    </View>
                    {isTimeEnabled && (
                      <TouchableOpacity
                        haptic={false}
                        onPress={() => setDatePickerVisibility(true)}
                        accessibilityRole="button"
                        accessibilityLabel={
                          language === "vi"
                            ? "Chọn giờ bắt đầu"
                            : "Choose start time"
                        }
                        style={{ minHeight: 44, justifyContent: "center" }}
                      >
                        <Text
                          style={{
                            color: Colors.parent.secondary,
                            fontSize: 13,
                            marginTop: 2,
                          }}
                        >
                          {format(selectedTime, "HH:mm")}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={{ height: 32, justifyContent: "center" }}>
                    <Switch
                      value={isTimeEnabled}
                      onValueChange={(val) => {
                        setIsTimeEnabled(val);
                        if (val) {
                          setSelectedTime(
                            normalizeStartDate(timeOfDay, selectedTime),
                          );
                          setDatePickerVisibility(true);
                        }
                      }}
                      trackColor={{
                        false: "#E2E8F0",
                        true: Colors.parent.success,
                      }}
                      thumbColor="#FFF"
                      ios_backgroundColor="#E2E8F0"
                      style={{ alignSelf: "center" }}
                    />
                  </View>
                </View>
              </>
            )}
            <DeadlineSettings
              enabled={penaltyEnabled}
              onEnabled={setPenaltyEnabled}
              time={deadlineTime}
              onTime={setDeadlineTime}
              period={timeOfDay}
              startTime={
                isTimeEnabled
                  ? `${String(selectedTime.getHours()).padStart(2, "0")}:${String(selectedTime.getMinutes()).padStart(2, "0")}`
                  : undefined
              }
              disabled={updateMutation.isPending}
            />
          </View>

          {/* Verification Section */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <View style={styles.settingLabel}>
                <Ionicons name="camera-outline" size={20} color="#64748B" />
                <Text style={styles.rowLabel}>{t("chores.proofPhoto")}</Text>
              </View>
              <View style={{ height: 32, justifyContent: "center" }}>
                <Switch
                  value={requirePhoto}
                  accessibilityLabel={t("chores.proofPhoto")}
                  onValueChange={(val) => {
                    setRequirePhoto(val);
                    if (!val) setRequireAI(false);
                  }}
                  trackColor={{ false: "#E2E8F0", true: Colors.parent.success }}
                  thumbColor="#FFF"
                  ios_backgroundColor="#E2E8F0"
                  style={{ alignSelf: "center" }}
                />
              </View>
            </View>
            {requirePhoto && isCurrentTaskAiReviewable && (
              <>
                <View style={styles.divider} />
                <View style={styles.inputRow}>
                  <View style={styles.settingLabel}>
                    <Ionicons name="sparkles" size={18} color="#8B5CF6" />
                    <Text style={styles.rowLabel}>{t("chores.useAi")}</Text>
                  </View>
                  <View style={{ height: 32, justifyContent: "center" }}>
                    <Switch
                      value={requireAI}
                      accessibilityLabel={t("chores.useAi")}
                      onValueChange={setRequireAI}
                      trackColor={{
                        false: "#E2E8F0",
                        true: Colors.parent.success,
                      }}
                      thumbColor="#FFF"
                      ios_backgroundColor="#E2E8F0"
                      style={{ alignSelf: "center" }}
                    />
                  </View>
                </View>
              </>
            )}
          </View>

          <View style={{ height: 40 }} />

          <TouchableOpacity
            haptic={false}
            style={[
              styles.deleteButtonContainer,
              deleteMutation.isPending && { opacity: 0.5 },
            ]}
            onPress={() => requestScope("delete")}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? (
              <ActivityIndicator size="small" color="#EF4444" />
            ) : (
              <Text style={styles.deleteButtonText}>{t("chores.delete")}</Text>
            )}
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <IconPickerModal
        visible={isIconPickerVisible}
        onClose={() => setIsIconPickerVisible(false)}
        selectedIconUrl={selectedIconUrl}
        onSelectIcon={(url) => {
          setSelectedIconUrl(url);
          setIsIconPickerVisible(false);
        }}
      />

      <CalendarModal
        visible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        selectedDate={startDate}
        minDate={format(new Date(), "yyyy-MM-dd")}
        onSelectDate={(dateString) => {
          setStartDate(dateString);
          setIsCalendarVisible(false);
        }}
      />

      <DropdownMenu
        visible={isRepeatMenuVisible}
        onClose={() => setIsRepeatMenuVisible(false)}
        options={["Mỗi ngày", "Một lần", "Ngày cụ thể"].map((value) => ({
          value,
          label: choreOptionLabel(language, value),
        }))}
        selectedValue={repeatType}
        onSelect={setRepeatType}
      />

      <DropdownMenu
        visible={isTimeOfDayMenuVisible}
        onClose={() => setIsTimeOfDayMenuVisible(false)}
        options={["Bất cứ lúc nào", "Buổi sáng", "Buổi chiều", "Buổi tối"].map(
          (value) => {
            const disabled = !isChorePeriodAvailable(
              startDate,
              value,
              periodNow,
            );
            return {
              value,
              disabled,
              label: `${choreOptionLabel(language, value)}${disabled ? (language === "vi" ? " · Đã qua" : " · Ended") : ""}`,
            };
          },
        )}
        selectedValue={timeOfDay}
        onSelect={(selectedVal) => {
          if (!isChorePeriodAvailable(startDate, selectedVal)) return;
          setTimeOfDay(selectedVal);
          if (selectedVal === "Bất cứ lúc nào") {
            setIsTimeEnabled(false);
          } else if (isTimeEnabled) {
            setSelectedTime(
              chooseChoreStartDate(selectedVal, selectedTime, language),
            );
          }
        }}
      />

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="time"
        date={selectedTime}
        onConfirm={(date: any) => {
          setSelectedTime(chooseChoreStartDate(timeOfDay, date, language));
          setDatePickerVisibility(false);
          setIsTimeEnabled(true);
        }}
        onCancel={() => {
          setDatePickerVisibility(false);
          if (!isTimeEnabled) setIsTimeEnabled(false);
        }}
        cancelTextIOS="Hủy"
        confirmTextIOS="Xác nhận"
      />
      <RecurringChoreScopeSheet
        visible={scopeAction !== null}
        action={scopeAction ?? "update"}
        dateLabel={format(selectedDate, "dd/MM/yyyy")}
        busy={
          updateMutation.isPending || deleteMutation.isPending || isUploading
        }
        onSelect={onScopeSelected}
        onCancel={() => setScopeAction(null)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  modalHeader: {
    flexShrink: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F3F4F6",
  },
  headerBtn: {
    padding: 8,
    minWidth: 60,
    minHeight: 44,
    maxWidth: "32%",
    justifyContent: "center",
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
  },
  addText: {
    ...Typography.bodyLarge,
    color: "#9CA3AF",
    fontWeight: "bold",
    textAlign: "right",
  },
  addTextActive: {
    color: Colors.parent.secondary,
  },
  modalTitle: {
    flex: 1,
    textAlign: "center",
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  iconSelection: {
    alignItems: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  editIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Colors.parent.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  inputGroup: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 56,
    paddingVertical: 8,
    gap: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 16,
  },
  textInput: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    minHeight: 40,
    paddingVertical: 8,
  },
  notesInput: {
    minHeight: 56,
    maxHeight: 120,
    textAlignVertical: "top",
  },
  sectionLabel: {
    ...Typography.bodySmall,
    color: "#64748B",
    marginBottom: 8,
    marginLeft: 8,
    textTransform: "uppercase",
  },
  pointsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  pointBtn: {
    backgroundColor: "#FFF",
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  pointValueBox: {
    flex: 1,
    backgroundColor: "#FFF",
    height: 56,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  pointValue: {
    ...Typography.h2,
    color: Colors.parent.text,
    fontWeight: "bold",
  },
  rowLabel: {
    flexShrink: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
  },
  valueWithIcon: {
    flexShrink: 1,
    maxWidth: "52%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  valueText: {
    flexShrink: 1,
    ...Typography.bodyMedium,
    color: "#64748B",
  },
  settingLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  hintText: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    marginHorizontal: 16,
    marginTop: -8,
    marginBottom: 12,
    fontFamily: "Roboto_400Regular",
  },
  deleteButtonContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  deleteButtonText: {
    ...Typography.bodyLarge,
    color: "#EF4444", // Red
  },
});
