import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { startOfWeek, addDays, isSameDay, format } from 'date-fns';

interface WeekCalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const dayNamesShort = ['CN', 'TH 2', 'TH 3', 'TH 4', 'TH 5', 'TH 6', 'TH 7'];

export function WeekCalendarStrip({ selectedDate, onSelectDate }: WeekCalendarStripProps) {
  // Lấy ngày đầu tiên của tuần (Chủ Nhật) dựa trên selectedDate
  const startDate = useMemo(() => {
    return startOfWeek(selectedDate, { weekStartsOn: 0 }); // 0 = Sunday
  }, [selectedDate]);

  // Tạo mảng 7 ngày cho tuần
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => addDays(startDate, index));
  }, [startDate]);

  return (
    <View className="flex-row justify-between py-2 bg-transparent">
      {weekDays.map((date, index) => {
        const isSelected = isSameDay(date, selectedDate);
        const isToday = isSameDay(date, new Date());
        
        return (
          <Pressable 
            key={index} 
            className="items-center justify-center flex-1"
            onPress={() => onSelectDate(date)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1
            })}
          >
            <Text className={`text-[12px] font-fredokaBold mb-2 uppercase ${isSelected ? 'text-black' : 'text-gray-800'}`}>
              {dayNamesShort[date.getDay()]}
            </Text>
            
            <View 
              className="w-10 h-10 rounded-full items-center justify-center border-2"
              style={{
                backgroundColor: isSelected ? '#FF9800' : 'transparent',
                borderColor: isSelected ? '#FF9800' : 'transparent'
              }}
            >
              <Text className={`text-[20px] font-fredokaBold ${
                isSelected ? 'text-white' : (isToday ? 'text-[#FF9800]' : 'text-black')
              }`}>
                {format(date, 'd')}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
