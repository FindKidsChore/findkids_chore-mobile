import React, { useState, useEffect, useMemo } from "react";
import { View, Text, Pressable, ScrollView, Dimensions } from "react-native";
import {
  startOfWeek,
  addDays,
  subWeeks,
  addWeeks,
  isSameDay,
  format,
} from "date-fns";
import * as Haptics from "expo-haptics";
import { useTranslation } from "../../i18n/useTranslation";
import type { WeekStart } from "../../store/weekStartPreferences";

interface WeekCalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  weekStartsOn: WeekStart;
}

const dayNamesShort = ["CN", "TH 2", "TH 3", "TH 4", "TH 5", "TH 6", "TH 7"];

export function WeekCalendarStrip({
  selectedDate,
  onSelectDate,
  weekStartsOn,
}: WeekCalendarStripProps) {
  const { language } = useTranslation();
  const screenWidth = Dimensions.get("window").width;

  // Focus week start date
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    return startOfWeek(selectedDate, { weekStartsOn });
  });

  // Sync currentWeekStart when selectedDate changes externally
  useEffect(() => {
    const selectedWeekStart = startOfWeek(selectedDate, { weekStartsOn });
    setCurrentWeekStart((current) =>
      isSameDay(selectedWeekStart, current) ? current : selectedWeekStart,
    );
  }, [selectedDate, weekStartsOn]);

  // Generate 3 consecutive weeks: [prevWeek, currentWeek, nextWeek]
  const prevWeekDays = useMemo(() => {
    const start = subWeeks(currentWeekStart, 1);
    return Array.from({ length: 7 }).map((_, index) => addDays(start, index));
  }, [currentWeekStart]);

  const currentWeekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) =>
      addDays(currentWeekStart, index),
    );
  }, [currentWeekStart]);

  const nextWeekDays = useMemo(() => {
    const start = addWeeks(currentWeekStart, 1);
    return Array.from({ length: 7 }).map((_, index) => addDays(start, index));
  }, [currentWeekStart]);

  const threeWeeks = useMemo(
    () => [prevWeekDays, currentWeekDays, nextWeekDays],
    [prevWeekDays, currentWeekDays, nextWeekDays],
  );

  const handleMomentumScrollEnd = (e: any) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(offsetX / screenWidth);

    if (pageIndex === 0) {
      // Swiped right -> Previous week
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentWeekStart((prev) => subWeeks(prev, 1));
    } else if (pageIndex === 2) {
      // Swiped left -> Next week
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentWeekStart((prev) => addWeeks(prev, 1));
    }
  };

  return (
    <View className="w-full">
      {/* FIXED Static Header for Day Names */}
      <View className="flex-row justify-between pt-2 pb-2 px-2 bg-transparent">
        {currentWeekDays.map((date) => (
          <View
            key={date.getDay()}
            className="items-center justify-center flex-1"
          >
            <Text className="text-[12px] font-semibold uppercase text-gray-800">
              {language === "vi"
                ? dayNamesShort[date.getDay()]
                : format(date, "EEE")}
            </Text>
          </View>
        ))}
      </View>

      {/* SWIPABLE Carousel for Date Numbers Only */}
      <ScrollView
        key={currentWeekStart.toISOString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        contentOffset={{ x: screenWidth, y: 0 }}
      >
        {threeWeeks.map((weekDays, weekIdx) => (
          <View
            key={weekIdx}
            style={{ width: screenWidth }}
            className="flex-row justify-between pb-3 px-2 bg-transparent"
          >
            {weekDays.map((date, index) => {
              const isSelected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, new Date());

              return (
                <Pressable
                  key={index}
                  className="items-center justify-center flex-1"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onSelectDate(date);
                  }}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center border-2"
                    style={{
                      backgroundColor: isSelected ? "#FF9800" : "transparent",
                      borderColor: isSelected ? "#FF9800" : "transparent",
                    }}
                  >
                    <Text
                      className={`text-[20px] font-bold ${isSelected ? "text-white" : isToday ? "text-[#FF9800]" : "text-black"}`}
                    >
                      {format(date, "d")}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
