import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useTranslation } from "../../i18n/useTranslation";
import "../ui/CalendarModal";
import {
  DAY_MS,
  formatRange,
  MAX_REPORT_DAYS,
  shiftDay,
  type DateRange,
} from "./statistics-dates";

const palette = Colors.parent;

type Props = {
  today: string;
  range: DateRange | null;
  focusDay: string;
  onClose: () => void;
  onApply: (range: DateRange) => void;
};

export function StatisticsCalendar({
  today,
  range,
  focusDay,
  onClose,
  onApply,
}: Props) {
  const { t, language } = useTranslation();
  const [start, setStart] = useState(range?.from);
  const [end, setEnd] = useState(range?.to);
  const [month, setMonth] = useState((range?.from ?? focusDay).slice(0, 7));
  const selected = start ? { from: start, to: end ?? start } : null;
  const withinLimit =
    !selected ||
    Date.parse(selected.to) - Date.parse(selected.from) <
      MAX_REPORT_DAYS * DAY_MS;
  const marked: Record<
    string,
    {
      color: string;
      textColor: string;
      startingDay?: boolean;
      endingDay?: boolean;
    }
  > = {};
  if (selected && withinLimit) {
    for (let day = selected.from; day <= selected.to; day = shiftDay(day, 1)) {
      const first = day === selected.from;
      const last = day === selected.to;
      marked[day] = {
        color: first || last ? palette.secondary : "#FEF3C7",
        textColor: palette.text,
        startingDay: first,
        endingDay: last,
      };
    }
  }
  LocaleConfig.defaultLocale = language === "vi" ? "vi" : "";
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
        />
        <View style={styles.dialog} accessibilityViewIsModal>
          <ScrollView bounces={false} contentContainerStyle={styles.content}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>
                {t("statistics.customRange")}
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={t("common.close")}
                style={styles.close}
              >
                <Ionicons name="close" size={23} color={palette.textMuted} />
              </Pressable>
            </View>
            <Calendar
              current={range?.from ?? focusDay}
              maxDate={today}
              firstDay={1}
              hideExtraDays
              disableAllTouchEventsForDisabledDays
              disableArrowRight={month >= today.slice(0, 7)}
              markingType="period"
              markedDates={marked}
              onMonthChange={({ dateString }) =>
                setMonth(dateString.slice(0, 7))
              }
              onDayPress={({ dateString }) => {
                if (dateString > today) return;
                if (!start || end) {
                  setStart(dateString);
                  setEnd(undefined);
                  return;
                }
                setStart(dateString < start ? dateString : start);
                setEnd(dateString < start ? start : dateString);
              }}
              theme={{
                arrowColor: palette.secondary,
                disabledArrowColor: palette.border,
                todayTextColor: palette.secondary,
                textMonthFontWeight: "700",
                dayTextColor: palette.text,
                textSectionTitleColor: palette.textMuted,
              }}
            />
            <Text style={styles.preview} accessibilityLiveRegion="polite">
              {!withinLimit
                ? t("statistics.rangeLimit", { days: MAX_REPORT_DAYS })
                : selected
                  ? formatRange(selected, language, today)
                  : t("statistics.chooseDates")}
            </Text>
            <Pressable
              style={[
                styles.apply,
                (!selected || !withinLimit) && styles.disabled,
              ]}
              disabled={!selected || !withinLimit}
              accessibilityRole="button"
              onPress={() => selected && onApply(selected)}
            >
              <Text style={styles.applyText}>{t("statistics.apply")}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(15,23,42,0.46)",
  },
  dialog: {
    maxHeight: "90%",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: palette.card,
    borderRadius: 24,
    overflow: "hidden",
  },
  content: { padding: 16, gap: 10 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: palette.textMuted,
    fontSize: 16,
    fontWeight: "600",
    flexShrink: 1,
  },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  preview: { textAlign: "center", color: palette.textMuted },
  apply: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    backgroundColor: palette.primary,
  },
  applyText: { color: palette.text, fontSize: 16, fontWeight: "700" },
  disabled: { opacity: 0.45 },
});
