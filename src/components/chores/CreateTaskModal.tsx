import { useTranslation } from "../../i18n/useTranslation";
import { choreOptionLabel } from "../../i18n/choreOptions";
import { catalogTitle } from "../../i18n/catalog";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React, { useRef, useState } from "react";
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
  Keyboard,
  ActionSheetIOS,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather, Entypo } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import {
  useChoreControllerCreateChoreBatch,
  getChoreControllerGetFamilyChoresQueryKey,
} from "../../api/chores-management/chores-management";
import { useFamilyControllerGetFamilyDetails } from "../../api/family-management/family-management";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { APP_ROLES } from "../../store/useAuthStore";
import { IconPickerModal } from "./IconPickerModal";
import { TemplatePickerModal } from "./TemplatePickerModal";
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
import { KidSelector } from "./KidSelector";
import { DropdownMenu } from "../ui/DropdownMenu";
import { useChoreClock } from "../../hooks/use-chore-clock";
import { CalendarModal } from "../ui/CalendarModal";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ensureUploadedUrl } from "../../api/upload";
import { format } from "date-fns";
import { uuid } from "expo-modules-core";
import type {
  AiChoreType,
  CreateChoreBatchDto,
} from "../../api/chores-management/schemas";

const MAX_ASSIGNMENT_RECIPIENTS = 50;

export interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (assignedCount: number) => void;
  initialKidId?: string | null;
}

export function CreateTaskModal({
  visible,
  onClose,
  onSuccess,
  initialKidId,
}: CreateTaskModalProps) {
  const { t, language } = useTranslation();
  const [taskName, setTaskName] = useState("");
  const [catalogTemplateId, setCatalogTemplateId] = useState<string>();
  const [notes, setNotes] = useState("");
  const [points, setPoints] = useState(1);
  const [hasTime, setHasTime] = useState(false);
  const [requirePhoto, setRequirePhoto] = useState(false);
  const [penaltyEnabled, setPenaltyEnabled] = useState(true);
  const [deadlineTime, setDeadlineTime] = useState("");
  const [requireAI, setRequireAI] = useState(false);
  const [aiChoreType, setAiChoreType] = useState<AiChoreType | null>(null);
  const [isIconPickerVisible, setIsIconPickerVisible] = useState(false);
  const [isTemplatePickerVisible, setIsTemplatePickerVisible] = useState(false);
  const [selectedIconUrl, setSelectedIconUrl] = useState<string | null>(null);

  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));

  const [isRepeatMenuVisible, setIsRepeatMenuVisible] = useState(false);
  const [repeatType, setRepeatType] = useState("Mỗi ngày");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const [isTimeOfDayMenuVisible, setIsTimeOfDayMenuVisible] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState("Bất cứ lúc nào");

  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  const queryClient = useQueryClient();
  const { data: family } = useFamilyControllerGetFamilyDetails();
  const createMutation = useChoreControllerCreateChoreBatch();
  const insets = useSafeAreaInsets();
  const [isUploading, setIsUploading] = useState(false);

  const kids = family?.members?.filter((m) => m.role === APP_ROLES.KID) || [];
  const defaultKidId =
    kids.find((kid) => kid.id === initialKidId)?.id ?? kids[0]?.id;
  const [selection, setSelection] = useState<string[] | null>(null);
  const selectedKidIds =
    selection === null
      ? defaultKidId
        ? [defaultKidId]
        : []
      : selection.filter((id) => kids.some((kid) => kid.id === id));
  const inFlight = useRef(false);
  const pendingSuccess = useRef<number | null>(null);
  const previousRequest = useRef<{
    signature: string;
    data: CreateChoreBatchDto;
  } | null>(null);
  const isBusy = isUploading || createMutation.isPending;
  const periodNow = useChoreClock(visible);
  const periodAvailable = isChorePeriodAvailable(
    startDate,
    timeOfDay,
    periodNow,
  );
  const canSubmit =
    periodAvailable &&
    taskName.trim().length >= 2 &&
    selectedKidIds.length > 0 &&
    points > 0 &&
    validDeadlineTime(deadlineTime) &&
    !isBusy;

  const isCurrentTaskAiReviewable = aiChoreType !== null;

  React.useEffect(() => {
    if (!isCurrentTaskAiReviewable && requireAI) {
      setRequireAI(false);
    }
  }, [isCurrentTaskAiReviewable, requireAI]);

  const resetForm = () => {
    setTaskName("");
    setCatalogTemplateId(undefined);
    setAiChoreType(null);
    setNotes("");
    setPoints(1);
    setHasTime(false);
    setRequirePhoto(false);
    setPenaltyEnabled(true);
    setDeadlineTime("");
    setRequireAI(false);
    setSelectedIconUrl(null);
    setStartDate(format(new Date(), "yyyy-MM-dd"));
    setRepeatType("Mỗi ngày");
    setSelectedDays([]);
    setTimeOfDay("Bất cứ lúc nào");
    setSelectedTime(new Date());
    setIsUploading(false);
    setSelection(null);
    previousRequest.current = null;
  };

  const handleIncrementPoints = () => {
    Haptics.selectionAsync();
    setPoints((p) => p + 1);
  };
  const handleDecrementPoints = () => {
    Haptics.selectionAsync();
    setPoints((p) => (p > 0 ? p - 1 : 0));
  };

  const handleTimeOfDayChange = (selectedVal: string) => {
    if (!isChorePeriodAvailable(startDate, selectedVal)) return;
    setTimeOfDay(selectedVal);
    if (selectedVal === "Bất cứ lúc nào") {
      setHasTime(false);
      setShowTimePicker(false);
      return;
    }
    if (hasTime) {
      setSelectedTime(
        chooseChoreStartDate(selectedVal, selectedTime, language),
      );
    }
  };

  const hasChanges = Boolean(
    penaltyEnabled !== true ||
    deadlineTime !== "" ||
    taskName.trim().length > 0 ||
    notes.trim().length > 0 ||
    points !== 1 ||
    selectedIconUrl !== null ||
    requirePhoto !== false ||
    requireAI !== false ||
    aiChoreType !== null ||
    hasTime !== false ||
    timeOfDay !== "Bất cứ lúc nào" ||
    repeatType !== "Mỗi ngày" ||
    selectedDays.length > 0 ||
    selection !== null,
  );

  const handleClose = () => {
    if (inFlight.current) return;
    if (hasChanges) {
      Alert.alert(t("chores.discard"), t("chores.discardConfirm"), [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("chores.cancelChanges"),
          style: "destructive",
          onPress: () => {
            resetForm();
            onClose();
          },
        },
      ]);
    } else {
      resetForm();
      onClose();
    }
  };

  const handleCreate = async () => {
    if (!canSubmit || inFlight.current) return;
    if (!isChorePeriodAvailable(startDate, timeOfDay)) {
      Alert.alert(
        language === "vi" ? "Buổi đã kết thúc" : "Period ended",
        language === "vi"
          ? "Chọn buổi chưa qua hoặc đổi ngày bắt đầu."
          : "Choose an available period or another start date.",
      );
      return;
    }
    inFlight.current = true;
    Keyboard.dismiss();

    try {
      // Map timeOfDay
      let timeOfDayEnum: "MORNING" | "AFTERNOON" | "EVENING" | "ANYTIME" =
        "ANYTIME";
      if (timeOfDay === "Buổi sáng") timeOfDayEnum = "MORNING";
      else if (timeOfDay === "Buổi chiều") timeOfDayEnum = "AFTERNOON";
      else if (timeOfDay === "Buổi tối") timeOfDayEnum = "EVENING";

      // Map alarmTime
      const alarmTimeStr = hasTime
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

      const settings = {
        title: catalogTitle("vi", catalogTemplateId, taskName.trim()),
        catalogTemplateId,
        kidIds: [...selectedKidIds].sort(),
        starsReward: points,
        dueDate: choreDeadlineIso(
          startDate,
          timeOfDay,
          deadlineTime,
          alarmTimeStr,
        ),
        deadlineTime:
          clampDeadlineTime(timeOfDay, deadlineTime, alarmTimeStr) || null,
        penaltyEnabled,
        timeOfDay: timeOfDayEnum,
        alarmTime: alarmTimeStr,
        requireProof: requirePhoto,
        aiReview: requirePhoto && requireAI && !!aiChoreType,
        aiChoreType,
        description: notes.trim() || undefined,
        repeatSchedule: mappedDays,
      };
      const signature = JSON.stringify([settings, selectedIconUrl]);
      if (previousRequest.current?.signature !== signature) {
        setIsUploading(true);
        const finalIconUrl = await ensureUploadedUrl(
          selectedIconUrl,
          "chores",
          { category: "chore_icon" },
        );
        previousRequest.current = {
          signature,
          data: {
            ...settings,
            requestId: uuid.v4(),
            imageUrl: finalIconUrl || undefined,
          },
        };
        setIsUploading(false);
      }

      if (!isChorePeriodAvailable(startDate, timeOfDay)) {
        throw new Error(
          language === "vi"
            ? "Buổi đã kết thúc. Chọn buổi khác hoặc đổi ngày bắt đầu."
            : "The period has ended. Choose another period or start date.",
        );
      }
      const result = await createMutation.mutateAsync({
        data: previousRequest.current.data,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      void queryClient.invalidateQueries({
        queryKey: getChoreControllerGetFamilyChoresQueryKey(),
      });
      resetForm();
      if (Platform.OS === "ios") pendingSuccess.current = result.assignedCount;
      onClose();
      if (Platform.OS !== "ios") onSuccess?.(result.assignedCount);
    } catch {
      Alert.alert(t("common.error"), t("chores.createError"));
    } finally {
      setIsUploading(false);
      inFlight.current = false;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
      onDismiss={() => {
        const assignedCount = pendingSuccess.current;
        pendingSuccess.current = null;
        if (assignedCount !== null) onSuccess?.(assignedCount);
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View
            style={[
              styles.modalHeader,
              { paddingTop: Math.max(insets.top, 16) },
            ]}
          >
            <TouchableOpacity
              haptic={false}
              onPress={handleClose}
              disabled={isBusy}
              style={styles.headerBtn}
            >
              <Text style={styles.cancelText}>{t("common.cancel")}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{t("chores.new")}</Text>
            <TouchableOpacity
              style={styles.headerBtn}
              disabled={!canSubmit}
              onPress={handleCreate}
            >
              <Text
                style={[styles.addText, canSubmit ? styles.addTextActive : {}]}
              >
                {isUploading
                  ? t("common.uploading")
                  : createMutation.isPending
                    ? t("common.creating")
                    : selectedKidIds.length > 1
                      ? t("chores.assignToMany", {
                          count: selectedKidIds.length,
                        })
                      : t("common.add")}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScroll}
            pointerEvents={isBusy ? "none" : "auto"}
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
                    color={Colors.parent.primary}
                  />
                )}
                <View style={styles.editIconBadge}>
                  <Ionicons name="pencil" size={12} color="#FFF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Input Group 1 */}
            <View style={styles.inputGroup}>
              <View style={styles.taskNameGroup}>
                <TextInput
                  style={[styles.textInput, styles.nameInput]}
                  accessibilityLabel={t("chores.name")}
                  placeholder={t("chores.name")}
                  placeholderTextColor={Colors.parent.textMuted}
                  value={taskName}
                  onChangeText={(name) => {
                    setTaskName(name);
                    setCatalogTemplateId(undefined);
                    setAiChoreType(null);
                    setRequireAI(false);
                  }}
                  numberOfLines={1}
                  multiline={false}
                />
                <TouchableOpacity
                  haptic={false}
                  style={styles.templateBtn}
                  onPress={() => {
                    Keyboard.dismiss();
                    setIsTemplatePickerVisible(true);
                  }}
                  accessibilityRole="button"
                >
                  <Ionicons
                    name="search"
                    size={18}
                    color={Colors.parent.secondary}
                  />
                  <Text style={styles.templateText}>
                    {t("chores.useTemplate")}
                  </Text>
                </TouchableOpacity>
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
              {/* Chọn bé */}
              <KidSelector
                kids={kids}
                selectedKidIds={selectedKidIds}
                initialKidId={defaultKidId}
                disabled={isBusy}
                onSelectKid={(id) => {
                  if (selectedKidIds.includes(id)) {
                    setSelection(
                      selectedKidIds.filter((kidId) => kidId !== id),
                    );
                  } else if (
                    selectedKidIds.length < MAX_ASSIGNMENT_RECIPIENTS
                  ) {
                    setSelection([...selectedKidIds, id]);
                  } else {
                    Alert.alert(
                      t("chores.assignmentLimit", {
                        count: MAX_ASSIGNMENT_RECIPIENTS,
                      }),
                    );
                  }
                }}
              />
            </View>

            {/* Points Section */}
            <Text style={styles.sectionLabel}>{t("chores.starsAward")}</Text>
            <View style={styles.pointsRow}>
              <TouchableOpacity
                style={styles.pointBtn}
                activeOpacity={1}
                onPress={handleDecrementPoints}
                accessibilityRole="button"
                accessibilityLabel={t("chores.decreaseStars")}
              >
                <Entypo
                  name="minus"
                  size={24}
                  color={Colors.parent.textMuted}
                />
              </TouchableOpacity>

              <View style={styles.pointValueBox}>
                <Text style={styles.pointValue}>{points}</Text>
                <Ionicons name="star" size={20} color={Colors.parent.warning} />
              </View>

              <TouchableOpacity
                style={styles.pointBtn}
                activeOpacity={1}
                onPress={handleIncrementPoints}
                accessibilityRole="button"
                accessibilityLabel={t("chores.increaseStars")}
              >
                <Entypo name="plus" size={24} color={Colors.parent.success} />
              </TouchableOpacity>
            </View>

            {/* Date & Repeat */}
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

            {/* Time Settings */}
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
                  <Ionicons
                    name="chevron-expand"
                    size={16}
                    color={Colors.parent.textMuted}
                  />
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
                      {hasTime && (
                        <TouchableOpacity
                          haptic={false}
                          accessibilityRole="button"
                          accessibilityLabel={
                            language === "vi"
                              ? "Chọn giờ bắt đầu"
                              : "Choose start time"
                          }
                          style={{ minHeight: 44, justifyContent: "center" }}
                          onPress={() => setShowTimePicker(true)}
                        >
                          <Text
                            style={{
                              color: Colors.parent.warning,
                              fontSize: 13,
                              marginTop: 4,
                              fontWeight: "500",
                            }}
                          >
                            {selectedTime.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: false,
                            })}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    <View style={{ height: 32, justifyContent: "center" }}>
                      <Switch
                        value={hasTime}
                        onValueChange={(val) => {
                          setHasTime(val);
                          if (val) {
                            if (Platform.OS === "android") {
                              setShowTimePicker(true);
                            }
                            setSelectedTime(
                              normalizeStartDate(timeOfDay, selectedTime),
                            );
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
                  {(Platform.OS === "ios" ? hasTime : showTimePicker) && (
                    <View style={{ alignItems: "center", marginVertical: 8 }}>
                      <DateTimePicker
                        value={selectedTime}
                        mode="time"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        is24Hour={true}
                        onChange={(event, date) => {
                          if (Platform.OS === "android") {
                            setShowTimePicker(false);
                          }
                          if (event.type === "set" && date) {
                            setSelectedTime(
                              chooseChoreStartDate(timeOfDay, date, language),
                            );
                          }
                        }}
                        textColor="#000"
                      />
                    </View>
                  )}
                </>
              )}
              <DeadlineSettings
                enabled={penaltyEnabled}
                onEnabled={setPenaltyEnabled}
                time={deadlineTime}
                onTime={setDeadlineTime}
                period={timeOfDay}
                startTime={
                  hasTime
                    ? `${String(selectedTime.getHours()).padStart(2, "0")}:${String(selectedTime.getMinutes()).padStart(2, "0")}`
                    : undefined
                }
                disabled={isBusy}
              />
            </View>

            {/* Verification Settings */}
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
          </ScrollView>
        </View>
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

      {/* Interactions Modals */}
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
        onSelect={handleTimeOfDayChange}
      />

      <TemplatePickerModal
        visible={isTemplatePickerVisible}
        onClose={() => setIsTemplatePickerVisible(false)}
        onSelectTemplate={(template) => {
          setTaskName(catalogTitle(language, template.id, template.name));
          setCatalogTemplateId(template.id);
          setAiChoreType(template.aiChoreType ?? null);
          setRequireAI(false);
          setPoints(template.points);
          setSelectedIconUrl(template.iconUrl);
          setIsTemplatePickerVisible(false);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F3F4F6", // Lighter gray for background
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
    minHeight: 44,
    justifyContent: "center",
    minWidth: 60,
    maxWidth: "40%",
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary, // Orange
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
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 18,
    fontWeight: "bold",
    flexShrink: 1,
    textAlign: "center",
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
    backgroundColor: Colors.parent.primary, // Lime green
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
  taskNameGroup: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 4,
  },
  nameInput: {
    flex: 0,
    fontWeight: "500",
    minHeight: 44,
  },
  notesInput: {
    minHeight: 56,
    maxHeight: 120,
    textAlignVertical: "top",
  },
  templateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#FFF7ED",
  },
  templateText: {
    ...Typography.bodySmall,
    color: Colors.parent.secondary,
    fontSize: 14,
    fontWeight: "500",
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
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontWeight: 400,
    flexShrink: 1,
  },
  settingLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  grayPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  grayPillText: {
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
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleSelected: {
    backgroundColor: Colors.parent.secondary,
  },
  dayText: {
    fontFamily: "Roboto_500Medium",
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "bold",
  },
  dayTextSelected: {
    color: "#FFF",
  },
  hintText: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    marginHorizontal: 16,
    marginTop: -8,
    marginBottom: 12,
    fontFamily: "Roboto_400Regular",
  },
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  calendarPopup: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    width: "90%",
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
});
