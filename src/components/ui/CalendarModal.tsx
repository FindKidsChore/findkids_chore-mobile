import React from "react";
import { View, StyleSheet, Modal, TouchableOpacity } from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { format } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import * as Haptics from "expo-haptics";
import { useLanguage } from "../../i18n/locale";

if (!LocaleConfig.locales["vi"]) {
  LocaleConfig.locales["vi"] = {
    monthNames: [
      "Tháng 1 năm",
      "Tháng 2 năm",
      "Tháng 3 năm",
      "Tháng 4 năm",
      "Tháng 5 năm",
      "Tháng 6 năm",
      "Tháng 7 năm",
      "Tháng 8 năm",
      "Tháng 9 năm",
      "Tháng 10 năm",
      "Tháng 11 năm",
      "Tháng 12 năm",
    ],
    monthNamesShort: [
      "Thg 1",
      "Thg 2",
      "Thg 3",
      "Thg 4",
      "Thg 5",
      "Thg 6",
      "Thg 7",
      "Thg 8",
      "Thg 9",
      "Thg 10",
      "Thg 11",
      "Thg 12",
    ],
    dayNames: [
      "Chủ Nhật",
      "Thứ 2",
      "Thứ 3",
      "Thứ 4",
      "Thứ 5",
      "Thứ 6",
      "Thứ 7",
    ],
    dayNamesShort: ["CN", "TH 2", "TH 3", "TH 4", "TH 5", "TH 6", "TH 7"],
    today: "Hôm nay",
  };
}

export interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDate?: string | Date;
  onSelectDate: (dateString: string, date: Date) => void;
  minDate?: string;
  maxDate?: string;
}

export function CalendarModal({
  visible,
  onClose,
  selectedDate,
  onSelectDate,
  minDate,
  maxDate,
}: CalendarModalProps) {
  const language = useLanguage();
  if (visible) LocaleConfig.defaultLocale = language === "vi" ? "vi" : "";
  const currentDateStr =
    typeof selectedDate === "string"
      ? selectedDate
      : selectedDate
        ? format(selectedDate, "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd");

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
          <Calendar
            key={language}
            current={currentDateStr}
            minDate={minDate}
            maxDate={maxDate}
            hideExtraDays={true}
            disableArrowLeft={false}
            disableArrowRight={false}
            onMonthChange={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            onDayPress={(day: any) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelectDate(day.dateString, new Date(day.dateString));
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
                selectedDayTextColor: "#FFF",
                todayTextColor: Colors.parent.warning,
                arrowColor: Colors.parent.warning,
                textMonthFontWeight: "bold",
                textSectionTitleColor: "#9CA3AF",
                textDayFontWeight: "bold",
                dayTextColor: "#0F172A",
                textDisabledColor: "#CBD5E1",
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
            markedDates={{
              [currentDateStr]: {
                selected: true,
                selectedColor: Colors.parent.warning,
                selectedTextColor: "#FFF",
              },
            }}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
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
