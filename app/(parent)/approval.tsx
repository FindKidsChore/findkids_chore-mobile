import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { TaskCard } from '../../src/components/ui/TaskCard';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { useChoreControllerGetFamilyChores, useChoreControllerReviewChore } from '../../src/api/chores-management/chores-management';
import * as Haptics from 'expo-haptics';
import { WeekCalendarStrip } from '../../src/components/ui/WeekCalendarStrip';
import { format, isSameDay } from 'date-fns';
import { vi } from 'date-fns/locale';

import { useFamilyControllerGetFamilyDetails } from '../../src/api/family-management/family-management';
import { APP_ROLES } from '../../src/store/useAuthStore';
import { CreateTaskModal } from '../../src/components/chores/CreateTaskModal';
import { ProfileHeader } from '../../src/components/ui/ProfileHeader';
import { Feather } from '@expo/vector-icons';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ApprovalScreen() {
  const insets = useSafeAreaInsets();
  const { data: chores, isLoading, refetch } = useChoreControllerGetFamilyChores();
  const { data: family } = useFamilyControllerGetFamilyDetails();
  const reviewMutation = useChoreControllerReviewChore();
  
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [modalVisible, setModalVisible] = React.useState(false);

  const kids = family?.members?.filter(m => m.role === APP_ROLES.KID) || [];
  const currentKid = kids[0];

  // Lọc các nhiệm vụ đang chờ duyệt (status: SUBMITTED)
  const pendingTasks = chores?.filter((chore) => chore.status === 'SUBMITTED') || [];

  const handleReview = (id: string, isApproved: boolean) => {
    if (isApproved) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    reviewMutation.mutate(
      { id, data: { status: isApproved ? 'APPROVED' : 'REJECTED' } },
      {
        onSuccess: () => {
          refetch();
        },
      }
    );
  };

  const morningTasks = pendingTasks.filter(task => {
    const taskWithDate = task as any;
    if (!taskWithDate.dueDate) return true;
    const hour = new Date(taskWithDate.dueDate).getHours();
    return hour >= 6 && hour < 12;
  });
  
  const afternoonTasks = pendingTasks.filter(task => {
    const taskWithDate = task as any;
    if (!taskWithDate.dueDate) return false;
    const hour = new Date(taskWithDate.dueDate).getHours();
    return hour >= 12 && hour < 18;
  });
  
  const eveningTasks = pendingTasks.filter(task => {
    const taskWithDate = task as any;
    if (!taskWithDate.dueDate) return false;
    const hour = new Date(taskWithDate.dueDate).getHours();
    return hour >= 18 || hour < 6;
  });

  const renderTaskGroup = (tasks: any[], title: string, icon: string) => {
    if (tasks.length === 0) return null;
    return (
      <View className="mb-6">
        <View className="flex-row items-center mb-3 ml-2">
          <Text className="text-[#9CA3AF] font-fredokaBold uppercase mr-2 text-sm">{title}</Text>
          <Feather name={icon as any} size={14} color="#9CA3AF" />
        </View>
        <View style={styles.list}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              title={task.title}
              assignee={(task.kid as any)?.name || 'Bé'}
              points={task.starsReward}
              status={'pending'}
              onApprove={() => handleReview(task.id, true)}
              onReject={() => handleReview(task.id, false)}
            />
          ))}
        </View>
      </View>
    );
  };

  return (
    <ParentScreen noScroll={true}>
      <View className="-mx-6 bg-[#F8FAFC]">
        <ProfileHeader 
          name={currentKid?.name || 'Bé'} 
          points={0} 
          onPressProfile={() => {}} 
          theme={{ pillBg: '#FFF', textColor: '#000', iconColor: '#000' }}
          style={{ paddingTop: Math.max(insets.top, 16), paddingBottom: 4 }}
        />
        
        {/* Calendar Header */}
        <View className="flex-row items-center justify-center mb-2 px-4 relative h-8">
          {!isSameDay(selectedDate, new Date()) && (
            <TouchableOpacity 
              className="absolute left-4"
              onPress={() => setSelectedDate(new Date())}
            >
              <Text className="text-[#FF9800] font-fredokaBold text-lg">
                ← Hôm nay
              </Text>
            </TouchableOpacity>
          )}
          <Text className="text-black font-fredokaBold text-lg">
            {isSameDay(selectedDate, new Date())
              ? format(selectedDate, "'Hôm nay, thg 'M d", { locale: vi })
              : format(selectedDate, "E', thg 'M d", { locale: vi })}
          </Text>
        </View>

        {/* Week Calendar */}
        <View className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <WeekCalendarStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        className="flex-1 -mx-6 px-6 pt-4 bg-[#F1F5F9]"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.parent.primary} style={{ marginTop: 40 }} />
        ) : pendingTasks.length === 0 ? (
          <Text style={{ textAlign: 'center', color: '#64748b', marginTop: 40 }}>
            Không có nhiệm vụ nào cần duyệt.
          </Text>
        ) : (
          <>
            {renderTaskGroup(morningTasks, "Buổi sáng", "sun")}
            {renderTaskGroup(afternoonTasks, "Buổi chiều", "sunset")}
            {renderTaskGroup(eveningTasks, "Buổi tối", "moon")}
          </>
        )}
      </ScrollView>

      {/* FAB - Thêm nhiệm vụ */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Feather name="plus" size={32} color="#FFF" />
      </TouchableOpacity>

      <CreateTaskModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)}
        onSuccess={() => refetch()}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#8CC63F', // Green primary
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8CC63F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 100,
  }
});
