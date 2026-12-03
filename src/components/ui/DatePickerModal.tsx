import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { useTranslation } from "../../i18n/useTranslation";
import "./CalendarModal";
import { format } from "date-fns";
import { Colors } from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

export interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDate?: Date | null;
  onSelectDate: (date: Date) => void;
  minYear?: number;
  maxYear?: number;
  title?: string;
}

export function DatePickerModal({
  visible,
  onClose,
  selectedDate,
  onSelectDate,
  minYear,
  maxYear = new Date().getFullYear(),
  title,
}: DatePickerModalProps) {
  const { t, language } = useTranslation();
  if (visible) LocaleConfig.defaultLocale = language === "vi" ? "vi" : "";
  const currentYear = new Date().getFullYear();
  const startYear = minYear ?? currentYear - 50;
  const endYear = maxYear;

  // Generate array of years from endYear down to startYear
  const years = Array.from(
    { length: Math.max(1, endYear - startYear + 1) },
    (_, i) => endYear - i,
  );

  const initialDateStr = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  const [calendarCurrentDate, setCalendarCurrentDate] =
    useState<string>(initialDateStr);

  useEffect(() => {
    if (visible) {
      if (selectedDate) {
        setCalendarCurrentDate(format(selectedDate, "yyyy-MM-dd"));
      } else {
        setCalendarCurrentDate(format(new Date(), "yyyy-MM-dd"));
      }
    }
  }, [visible, selectedDate]);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.calendarOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.calendarPopup}>
          {/* Year Selector */}
          <View style={styles.yearSelectorHeader}>
            <Text style={styles.yearSelectorTitle}>
              {title ?? t("onboarding.chooseYear")}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.yearScrollContent}
            >
              {years.map((y) => {
                const activeYear = parseInt(
                  calendarCurrentDate.split("-")[0],
                  10,
                );
                const isSelected = activeYear === y;
                return (
                  <TouchableOpacity
                    key={y}
                    style={[
                      styles.yearChip,
                      isSelected && styles.yearChipSelected,
                    ]}
                    onPress={() => {
                      const monthDay = calendarCurrentDate.substring(4);
                      setCalendarCurrentDate(`${y}${monthDay}`);
                    }}
                  >
                    <Text
                      style={[
                        styles.yearChipText,
                        isSelected && styles.yearChipTextSelected,
                      ]}
                    >
                      {y}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <Calendar
            key={`${language}:${calendarCurrentDate}`}
            current={calendarCurrentDate}
            maxDate={format(new Date(), "yyyy-MM-dd")}
            disableArrowLeft={false}
            disableArrowRight={false}
            onMonthChange={(month: any) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setCalendarCurrentDate(month.dateString);
            }}
            onDayPress={(day: any) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelectDate(new Date(day.dateString));
              onClose();
            }}
            renderArrow={(direction) => (
              <View style={{ opacity: 1 }}>
                <Ionicons
                  name={
                    direction === "left" ? "chevron-back" : "chevron-forward"
                  }
                  size={22}
                  color={Colors.parent.warning}
                />
              </View>
            )}
            theme={
              {
                selectedDayBackgroundColor: Colors.parent.warning,
                todayTextColor: Colors.parent.warning,
                arrowColor: Colors.parent.warning,
                textMonthFontWeight: "bold",
                textSectionTitleColor: "#9CA3AF",
                "stylesheet.calendar.header": {
                  arrow: {
                    padding: 8,
                    opacity: 1,
                  },
                  disabledArrowImage: {
                    opacity: 1,
                  },
                },
                "stylesheet.day.basic": {
                  base: {
                    width: 32,
                    height: 32,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 1,
                  },
                  selected: {
                    backgroundColor: Colors.parent.warning,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 1,
                  },
                  today: {
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                  text: {
                    marginTop: 0,
                    fontWeight: "bold",
                  },
                  selectedText: {
                    fontWeight: "bold",
                  },
                  todayText: {
                    fontWeight: "bold",
                  },
                },
              } as any
            }
            markedDates={
              selectedDate
                ? {
                    [format(selectedDate, "yyyy-MM-dd")]: {
                      selected: true,
                      selectedColor: Colors.parent.warning,
                      selectedTextColor: "#FFF",
                    },
                  }
                : {}
            }
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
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
  yearSelectorHeader: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  yearSelectorTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9CA3AF",
    marginBottom: 6,
    paddingLeft: 4,
    textTransform: "uppercase",
  },
  yearScrollContent: {
    gap: 8,
    paddingHorizontal: 4,
  },
  yearChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  yearChipSelected: {
    backgroundColor: Colors.parent.warning,
  },
  yearChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  yearChipTextSelected: {
    color: "#FFF",
  },
});
