import React, { useEffect, useState } from "react";
import { Alert, View, Text, Switch, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useTranslation } from "../../i18n/useTranslation";
import {
  defaultDeadlineTime,
  clampDeadlineTime,
  normalizeStartDate,
} from "../../utils/chore-deadline";
export { choreDeadlineIso } from "../../utils/chore-deadline";

export const validDeadlineTime = (value: string) =>
  value === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function chooseChoreStartDate(
  period: string,
  date: Date,
  language: string,
) {
  const adjusted = normalizeStartDate(period, date);
  if (
    date.getHours() !== adjusted.getHours() ||
    date.getMinutes() !== adjusted.getMinutes()
  ) {
    const time = `${String(adjusted.getHours()).padStart(2, "0")}:${String(adjusted.getMinutes()).padStart(2, "0")}`;
    Alert.alert(
      language === "vi" ? "Đã điều chỉnh giờ bắt đầu" : "Start time adjusted",
      language === "vi"
        ? `Giờ bắt đầu được đặt về ${time} để nằm trong buổi và dành ít nhất 30 phút làm nhiệm vụ.`
        : `Start time changed to ${time} to fit the period and allow at least 30 minutes for the task.`,
    );
  }
  return adjusted;
}

export function ChoreTimeHelp({
  topic,
}: {
  topic: "reminder" | "deadline" | "penalty";
}) {
  const { language } = useTranslation();
  const vi = language === "vi";
  const copy = {
    reminder: {
      title: vi ? "Giờ bắt đầu" : "Start time",
      body: vi
        ? "Giờ bắt đầu phải dành ít nhất 30 phút trước cuối buổi:\n\n• Sáng: 08:00–11:30\n• Chiều: 12:00–17:30\n• Tối: 18:00–20:30\n• Bất cứ lúc nào: muộn nhất 23:29\n\nChọn sát cuối buổi sẽ về giờ muộn nhất ở trên. Chọn ngoài khung buổi sẽ về giờ đầu buổi (08:00, 12:00, 18:00).\n\nLần nhắc bắt đầu không tính vào ba lần nhắc trước khi trừ sao."
        : "Allow at least 30 minutes before the period ends:\n\n• Morning: 08:00–11:30\n• Afternoon: 12:00–17:30\n• Evening: 18:00–20:30\n• Anytime: latest start 23:29\n\nLate in-period choices clamp to these limits. Choices outside the period reset to its start (08:00, 12:00, 18:00).\n\nThe start reminder does not count toward the three penalty reminders.",
    },
    deadline: {
      title: vi ? "Giờ kết thúc nhiệm vụ" : "Task deadline",
      body: vi
        ? "Giờ kết thúc tối thiểu bằng giờ bắt đầu + 30 phút. Ví dụ bắt đầu 08:00, chọn 01:00, 08:00 hoặc 08:29 đều về 08:30.\n\nGiới hạn theo buổi:\n• Sáng: 12:00\n• Chiều: 18:00\n• Tối: 21:00\n• Bất cứ lúc nào: 23:59\n\nGiờ bắt đầu sát cuối buổi cũng được điều chỉnh để đủ 30 phút. Nếu không đặt giờ bắt đầu, dùng hạn theo buổi. Các mốc tính theo giờ Việt Nam; không chuyển sang ngày sau. Thời điểm trừ sao vẫn phụ thuộc đủ ba lần nhắc và thời gian chờ."
        : "End time must be at least start + 30 minutes. For an 08:00 start, choosing 01:00, 08:00 or 08:29 becomes 08:30.\n\nPeriod limits:\n• Morning: 12:00\n• Afternoon: 18:00\n• Evening: 21:00\n• Anytime: 23:59\n\nLate starts are also adjusted to allow 30 minutes. Without a start time, use the period deadline. Times use Vietnam time without rolling to the next day. Penalties still require three reminders and the waiting period.",
    },
    penalty: {
      title: vi ? "Nhắc nhở và trừ sao" : "Reminders and star penalties",
      body: vi
        ? "Bé được nhắc ba lần, cách nhau ít nhất 10 phút trước khi xét phạt. Buổi sáng và chiều nhắc sau hạn; buổi tối và bất cứ lúc nào nhắc trước hạn để tránh giờ ngủ.\n\nNếu vẫn chưa nộp, mức phạt bằng sao nhiệm vụ nhưng tối đa số dư hiện có. Không âm và không thu bù.\n\nKhông phạt khi chờ duyệt hoặc chưa gửi đủ ba lần nhắc hợp lệ."
        : "Your child receives three reminders at least 10 minutes apart before a penalty. Morning and afternoon reminders follow the deadline; evening and anytime reminders are sent earlier to avoid bedtime.\n\nIf still not submitted, the penalty equals the reward, capped at the current balance. No debt or later collection.\n\nNo penalty while awaiting review or before three successful reminders.",
    },
  }[topic];
  return (
    <TouchableOpacity
      haptic={false}
      accessibilityRole="button"
      accessibilityLabel={
        vi ? `Hướng dẫn: ${copy.title}` : `Help: ${copy.title}`
      }
      onPress={() => Alert.alert(copy.title, copy.body)}
      style={styles.helpButton}
    >
      <Ionicons
        name="help-circle-outline"
        size={21}
        color={Colors.parent.textMuted}
      />
    </TouchableOpacity>
  );
}
export function DeadlineSettings({
  enabled,
  onEnabled,
  time,
  onTime,
  period,
  startTime,
  disabled = false,
}: {
  enabled: boolean;
  onEnabled: (value: boolean) => void;
  time: string;
  onTime: (value: string) => void;
  period: string;
  startTime?: string;
  disabled?: boolean;
}) {
  const { language } = useTranslation();
  const vi = language === "vi";
  const [pickerVisible, setPickerVisible] = useState(false);
  const [adjustment, setAdjustment] = useState("");
  useEffect(() => {
    const limited = clampDeadlineTime(period, time, startTime);
    if (limited !== time) {
      onTime(limited);
      setAdjustment(limited);
    }
    if (!time) setAdjustment("");
  }, [period, time, startTime, onTime]);
  const customDeadline = time !== "";
  const pickerDate = new Date();
  const [hours, minutes] = (
    validDeadlineTime(time) && time ? time : defaultDeadlineTime(period)
  )
    .split(":")
    .map(Number);
  pickerDate.setHours(hours, minutes, 0, 0);
  return (
    <>
      <View style={styles.divider} />
      <View style={styles.row}>
        <View style={styles.labelGroup}>
          <View style={styles.labelWithHelp}>
            <Text style={styles.label}>{vi ? "Giờ kết thúc" : "End time"}</Text>
            <ChoreTimeHelp topic="deadline" />
          </View>
          {!customDeadline && (
            <Text style={styles.defaultValue}>
              {vi ? "Theo buổi" : "Period default"} ·{" "}
              {period === "Bất cứ lúc nào"
                ? vi
                  ? "Hết ngày"
                  : "End of day"
                : defaultDeadlineTime(period)}
            </Text>
          )}
        </View>
        <Switch
          value={customDeadline}
          onValueChange={(value) => {
            onTime(value ? defaultDeadlineTime(period) : "");
            setPickerVisible(value);
          }}
          disabled={disabled}
          accessibilityLabel={vi ? "Đặt giờ kết thúc" : "Set end time"}
          trackColor={{ false: "#E2E8F0", true: Colors.parent.success }}
          thumbColor="#FFF"
          ios_backgroundColor="#E2E8F0"
        />
      </View>
      {customDeadline && (
        <TouchableOpacity
          haptic={false}
          style={styles.row}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={
            vi
              ? `Chọn giờ kết thúc, hiện tại ${time}`
              : `Choose deadline, currently ${time}`
          }
          onPress={() => setPickerVisible(true)}
        >
          <Text style={styles.label}>{vi ? "Kết thúc lúc" : "Due at"}</Text>
          <View style={styles.timeValue}>
            <Text style={styles.selectedTime}>{time}</Text>
            <Ionicons
              name="chevron-down"
              size={16}
              color={Colors.parent.textMuted}
            />
          </View>
        </TouchableOpacity>
      )}
      {!!adjustment && adjustment === time && customDeadline && (
        <Text accessibilityLiveRegion="polite" style={styles.adjustmentNotice}>
          {vi
            ? `Đã điều chỉnh về ${adjustment}: tối thiểu 30 phút sau giờ bắt đầu và trong giới hạn buổi.`
            : `Adjusted to ${adjustment}: at least 30 minutes after the start and within the period.`}
        </Text>
      )}
      <View style={styles.divider} />
      <View style={styles.row}>
        <View style={styles.labelWithHelp}>
          <Text style={styles.label}>
            {vi ? "Nhắc và trừ sao" : "Reminders & penalties"}
          </Text>
          <ChoreTimeHelp topic="penalty" />
        </View>
        <Switch
          value={enabled}
          onValueChange={onEnabled}
          disabled={disabled}
          accessibilityLabel={
            vi ? "Bật nhắc và trừ sao" : "Enable reminders and penalties"
          }
          trackColor={{ false: "#E2E8F0", true: Colors.parent.success }}
          thumbColor="#FFF"
          ios_backgroundColor="#E2E8F0"
        />
      </View>
      <DateTimePickerModal
        isVisible={pickerVisible && !disabled}
        mode="time"
        date={pickerDate}
        is24Hour
        onCancel={() => setPickerVisible(false)}
        onConfirm={(date) => {
          setPickerVisible(false);
          const selected = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
          const limited = clampDeadlineTime(period, selected, startTime);
          setAdjustment(selected === limited ? "" : limited);
          onTime(limited);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  adjustmentNotice: {
    fontSize: 12,
    lineHeight: 18,
    color: Colors.parent.textMuted,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  row: {
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginLeft: 16 },
  labelGroup: { flex: 1 },
  labelWithHelp: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    flexShrink: 1,
  },
  label: { ...Typography.bodyMedium, color: Colors.parent.text, flexShrink: 1 },
  defaultValue: { ...Typography.caption, color: Colors.parent.textMuted },
  helpButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  timeValue: { flexDirection: "row", gap: 8, alignItems: "center" },
  selectedTime: {
    ...Typography.bodyMedium,
    color: Colors.parent.success,
    fontWeight: "600",
  },
});
