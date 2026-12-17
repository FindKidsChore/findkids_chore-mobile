import { useTranslation } from "../../i18n/useTranslation";
import { choreOptionLabel } from "../../i18n/choreOptions";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";

const DAYS_OF_WEEK = ["CN", "TH 2", "TH 3", "TH 4", "TH 5", "TH 6", "TH 7"];

export interface DateRepeatSectionProps {
  startDate: string;
  onPressStartDate: () => void;
  repeatType: string;
  onPressRepeatType: () => void;
  selectedDays: number[];
  onToggleDay: (dayIndex: number) => void;
}

export function DateRepeatSection({
  startDate,
  onPressStartDate,
  repeatType,
  onPressRepeatType,
  selectedDays,
  onToggleDay,
}: DateRepeatSectionProps) {
  const { t, language } = useTranslation();
  const isToday = startDate === format(new Date(), "yyyy-MM-dd");
  const formattedStartDate = isToday
    ? t("common.today")
    : startDate
      ? new Date(`${startDate}T12:00:00`).toLocaleDateString(language)
      : t("common.today");

  return (
    <View style={styles.inputGroup}>
      {/* Ngày bắt đầu */}
      <View style={styles.inputRow}>
        <Text style={styles.rowLabel}>{t("chores.startDate")}</Text>
        <TouchableOpacity
          haptic={false}
          style={styles.grayPill}
          onPress={onPressStartDate}
        >
          <Text style={styles.grayPillText}>{formattedStartDate}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      {/* Lặp lại */}
      <TouchableOpacity
        haptic={false}
        style={styles.inputRow}
        onPress={onPressRepeatType}
      >
        <Text style={styles.rowLabel}>{t("chores.repeat")}</Text>
        <View style={styles.valueWithIcon}>
          <Text style={styles.valueText}>
            {repeatType === "Ngày cụ thể"
              ? t("chores.onSpecificDays")
              : choreOptionLabel(language, repeatType)}
          </Text>
          <Ionicons
            name="chevron-expand"
            size={16}
            color={Colors.parent.textMuted}
          />
        </View>
      </TouchableOpacity>

      {/* Chọn các ngày cụ thể */}
      {repeatType === "Ngày cụ thể" && (
        <>
          <View style={styles.divider} />
          <View style={styles.daysContainer}>
            {DAYS_OF_WEEK.map((day, index) => {
              const isSelected = selectedDays.includes(index);
              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={1}
                  style={[
                    styles.dayCircle,
                    isSelected && styles.dayCircleSelected,
                  ]}
                  onPress={() => onToggleDay(index)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.dayTextSelected,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
    height: 56,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 16,
  },
  rowLabel: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontWeight: "400",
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
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  valueText: {
    ...Typography.bodyMedium,
    color: "#9CA3AF",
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
});
