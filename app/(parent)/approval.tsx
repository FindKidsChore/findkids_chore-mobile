import { HapticTouchableOpacity as TouchableOpacity } from '../../src/components/ui/HapticTouchableOpacity';
import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { CompactTaskCard } from '../../src/components/chores/CompactTaskCard';
import { CustomRefreshControl } from '../../src/components/ui/CustomRefreshControl';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { useChoreControllerGetFamilyChores, useChoreControllerReviewChore, useChoreControllerDeleteChore } from '../../src/api/chores-management/chores-management';
import * as Haptics from 'expo-haptics';
import { WeekCalendarStrip } from '../../src/components/chores/WeekCalendarStrip';
import { format, isSameDay, isBefore, startOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useFamilyControllerGetFamilyDetails } from '../../src/api/family-management/family-management';
import { APP_ROLES } from '../../src/store/useAuthStore';
import { CreateTaskModal } from '../../src/components/chores/CreateTaskModal';
import { EditTaskModal } from '../../src/components/chores/EditTaskModal';
import { ProfileHeader } from '../../src/components/profile/ProfileHeader';
import { ProfileSwitcherModal } from '../../src/components/profile/ProfileSwitcherModal';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ApprovalScreen() {
  const insets = useSafeAreaInsets();
  const { data: chores, isLoading, refetch } = useChoreControllerGetFamilyChores();
  const { data: family } = useFamilyControllerGetFamilyDetails();
  const reviewMutation = useChoreControllerReviewChore();
  const deleteMutation = useChoreControllerDeleteChore();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'ACCEPTED' | 'APPROVAL'>('ALL');
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  const [selectedTaskForEdit, setSelectedTaskForEdit] = useState<any>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const mockChildren = [
    { id: '1', name: 'Bé Bo', points: 0, tasksCount: 2, avatarEmoji: '👦🏻' }
  ];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  const allMembers = (family as any)?.users || (family as any)?.members || [];
  const kids = allMembers.filter((m: any) => m.role === APP_ROLES.KID);

  React.useEffect(() => {
    if (kids.length > 0 && !selectedKidId) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids]);

  const currentKid = kids.find((m: any) => m.id === selectedKidId) || kids[0];

  const handleQuickApprove = (id: string, onConfirm: () => void) => {
    Alert.alert(
      "Duyệt nhanh",
      "Bạn có chắc chắn muốn duyệt nhiệm vụ này không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đồng ý",
          onPress: () => {
            onConfirm();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            reviewMutation.mutate(
              { id, data: { status: 'APPROVED' } }, // Assuming 'APPROVED' is the status in ReviewChoreDtoStatus
              {
                onSuccess: () => refetch(),
              }
            );
          }
        }
      ]
    );
  };

  // Safe mapping arrays

  const rawChores = chores && chores.length > 0 ? chores : [];

  // Helper kiểm tra trùng khớp ngày cho cả công việc 1 lần và công việc lặp lại
  const checkIsDateMatch = (chore: any, targetDate: Date) => {
    if (!chore.dueDate) return true;

    const taskStartDate = startOfDay(new Date(chore.dueDate));
    const currentTargetDate = startOfDay(targetDate);

    // Không hiển thị trước ngày bắt đầu của nhiệm vụ
    if (isBefore(currentTargetDate, taskStartDate)) {
      return false;
    }

    // Nếu có lịch lặp lại (repeatSchedule)
    if (Array.isArray(chore.repeatSchedule) && chore.repeatSchedule.length > 0) {
      const DAY_CODE_MAP: Record<number, string> = {
        0: 'SUN', 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI', 6: 'SAT'
      };
      const selectedDayCode = DAY_CODE_MAP[targetDate.getDay()];
      return chore.repeatSchedule.includes(selectedDayCode);
    }

    // Nhiệm vụ 1 lần (không lặp lại)
    return isSameDay(new Date(chore.dueDate), targetDate);
  };

  // Lọc nhiệm vụ theo bé hiện tại được chọn và theo ngày được chọn trên Lịch
  const safeChores = rawChores.filter((c: any) => {
    const isKidMatch = currentKid?.id ? (!c.kidId || c.kidId === currentKid.id) : true;
    const isDateMatch = checkIsDateMatch(c, selectedDate);
    return isKidMatch && isDateMatch;
  });

  const pendingTasks = safeChores.filter((c: any) => c.status === 'PENDING');
  const acceptedTasks = safeChores.filter((c: any) => c.status === 'ACCEPTED' || c.status === 'IN_PROGRESS' || c.status === 'DOING');
  const approvalTasks = safeChores.filter((c: any) => c.status === 'WAITING_APPROVAL' || c.status === 'SUBMITTED');

  let displayTasks = safeChores;
  if (activeTab === 'PENDING') displayTasks = pendingTasks;
  if (activeTab === 'ACCEPTED') displayTasks = acceptedTasks;
  if (activeTab === 'APPROVAL') displayTasks = approvalTasks;

  // Tính số nhiệm vụ hạn hôm nay cho từng bé trong ProfileSwitcherModal
  const childrenListData = kids.map((k: any) => {
    const count = (chores || []).filter((c: any) => {
      const isKidMatch = c.kidId === k.id;
      const isDateMatch = checkIsDateMatch(c, selectedDate);
      return isKidMatch && isDateMatch;
    }).length;

    return {
      id: k.id,
      name: k.name || 'Bé',
      points: k.starBalance || k.points || 0,
      tasksCount: count,
      imageUrl: k.avatarUrl,
    };
  });

  const TabItem = ({ title, count, isActive, onPress, showBadge = true }: any) => (
    <TouchableOpacity
      style={[styles.tabItem, isActive && styles.tabItemActive]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{title}</Text>
      {showBadge && count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ParentScreen noScroll={true}>
      <View className="-mx-4 bg-[#F8FAFC]">
        <ProfileHeader
          name={currentKid?.name || 'Bé Bo'}
          points={currentKid?.starBalance || currentKid?.points || 0}
          imageUrl={currentKid?.avatarUrl}
          onPressProfile={() => setIsProfileModalVisible(true)}
          theme={{ pillBg: '#FFF', textColor: '#000', iconColor: '#000' }}
        />

        {/* Calendar Header */}
        <View className="flex-row items-center justify-center my-3 px-4 relative h-8">
          {!isSameDay(selectedDate, new Date()) && (
            isBefore(startOfDay(selectedDate), startOfDay(new Date())) ? (
              <TouchableOpacity
                className="absolute right-4"
                onPress={() => setSelectedDate(new Date())}
              >
                <View className="flex-row items-center gap-1">
                  <Text className="text-[#FF9800] font-bold text-lg">
                    Hôm nay
                  </Text>
                  <Feather name="arrow-right" size={20} color="#FF9800" />
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className="absolute left-4"
                onPress={() => setSelectedDate(new Date())}
              >
                <View className="flex-row items-center gap-1">
                  <Feather name="arrow-left" size={20} color="#FF9800" />
                  <Text className="text-[#FF9800] font-bold text-lg">
                    Hôm nay
                  </Text>
                </View>
              </TouchableOpacity>
            )
          )}
          <Text className="text-black font-bold text-lg">
            {isSameDay(selectedDate, new Date())
              ? format(selectedDate, "'Hôm nay, thg 'M d", { locale: vi })
              : format(selectedDate, "E', thg 'M d", { locale: vi })}
          </Text>
        </View>

        {/* Week Calendar */}
        <View className="bg-[#F8FAFC]">
          <WeekCalendarStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </View>

        {/* Custom Tabs */}
        <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            <TabItem
              title="Tất cả"
              isActive={activeTab === 'ALL'}
              onPress={() => setActiveTab('ALL')}
              showBadge={false}
            />
            <TabItem
              title="Đang chờ"
              count={pendingTasks.length}
              isActive={activeTab === 'PENDING'}
              onPress={() => setActiveTab('PENDING')}
            />
            <TabItem
              title="Đã nhận"
              count={acceptedTasks.length}
              isActive={activeTab === 'ACCEPTED'}
              onPress={() => setActiveTab('ACCEPTED')}
            />
            <TabItem
              title="Cần duyệt"
              count={approvalTasks.length}
              isActive={activeTab === 'APPROVAL'}
              onPress={() => setActiveTab('APPROVAL')}
            />
          </ScrollView>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 -mx-4 px-4 pt-4 bg-[#F1F5F9]"
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <CustomRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.parent.primary} style={{ marginTop: 40 }} />
        ) : displayTasks.length === 0 ? (
          <Text style={{ textAlign: 'center', color: '#64748b', marginTop: 40 }}>
            Không có nhiệm vụ nào.
          </Text>
        ) : (
          <View style={styles.list}>
            {(() => {
              const morningTasks: any[] = [];
              const afternoonTasks: any[] = [];
              const eveningTasks: any[] = [];
              const anytimeTasks: any[] = [];

              displayTasks.forEach((task: any) => {
                const tod = task.timeOfDay || 'ANYTIME';
                if (tod === 'MORNING') {
                  morningTasks.push(task);
                } else if (tod === 'AFTERNOON') {
                  afternoonTasks.push(task);
                } else if (tod === 'EVENING') {
                  eveningTasks.push(task);
                } else if (task.alarmTime) {
                  const hour = parseInt(task.alarmTime.split(':')[0], 10);
                  if (hour < 12) morningTasks.push(task);
                  else if (hour < 18) afternoonTasks.push(task);
                  else eveningTasks.push(task);
                } else {
                  anytimeTasks.push(task);
                }
              });

              const renderTaskItem = (task: any) => {
                const taskTime = task.alarmTime ? task.alarmTime : undefined;
                const needsApproval = task.status === 'WAITING_APPROVAL' || task.status === 'SUBMITTED';
                const isOverdue = task.dueDate ? new Date(task.dueDate) < new Date() : false;

                const isPending = task.status === 'PENDING';
                const canEdit = isPending && (activeTab === 'PENDING' || activeTab === 'ALL');

                return (
                  <CompactTaskCard
                    key={task.id}
                    title={task.title}
                    points={task.reward || task.starsReward || 0}
                    time={taskTime}
                    isOverdue={isOverdue}
                    imageUrl={task.imageUrl}
                    selectable={needsApproval && activeTab === 'APPROVAL'}
                    onSelect={(onConfirm) => handleQuickApprove(task.id, onConfirm)}
                    onPress={canEdit ? () => { setSelectedTaskForEdit(task); setIsEditModalVisible(true); } : undefined}
                  />
                );
              };

              const renderSection = (title: string, icon: any, tasks: any[]) => {
                if (tasks.length === 0) return null;
                return (
                  <View style={styles.sectionContainer} key={title}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>{title}</Text>
                      <Feather name={icon} size={14} color="#94A3B8" />
                    </View>
                    {tasks.map(renderTaskItem)}
                  </View>
                );
              };

              return (
                <>
                  {renderSection('BUỔI SÁNG', 'sun', morningTasks)}
                  {renderSection('BUỔI CHIỀU', 'sun', afternoonTasks)}
                  {renderSection('BUỔI TỐI', 'moon', eveningTasks)}
                  {renderSection('BẤT CỨ LÚC NÀO', 'refresh-ccw', anytimeTasks)}
                </>
              );
            })()}
          </View>
        )}
      </ScrollView>

      {/* FAB - Thêm nhiệm vụ */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Feather name="plus" size={32} color="#FFF" />
      </TouchableOpacity>

      {/* Modals */}
      <CreateTaskModal
        visible={modalVisible}
        initialKidId={currentKid?.id}
        onClose={() => {
          setModalVisible(false);
          refetch(); // Refresh list after adding
        }}
      />

      <EditTaskModal
        visible={isEditModalVisible}
        task={selectedTaskForEdit}
        initialKidId={currentKid?.id}
        onClose={() => {
          setIsEditModalVisible(false);
          setSelectedTaskForEdit(null);
          refetch(); // Refresh list after editing/deleting
        }}
      />

      <ProfileSwitcherModal
        visible={isProfileModalVisible}
        onClose={() => setIsProfileModalVisible(false)}
        childrenList={childrenListData.length > 0 ? childrenListData : mockChildren}
        selectedChildId={currentKid?.id}
        onSelectChild={(id) => {
          setSelectedKidId(id);
          setIsProfileModalVisible(false);
        }}
        onAddChild={() => {
          setIsProfileModalVisible(false);
        }}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  tabsContainer: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 8,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'transparent',
    gap: 6,
  },
  tabItemActive: {
    backgroundColor: '#8CC63F', // Green primary
  },
  tabText: {
    ...Typography.bodyMedium,
    color: '#64748B', // Slate 500
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF', // White
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingLeft: 4,
  },
  sectionTitle: {
    ...Typography.bodySmall,
    color: '#64748B', // Slate 500
    textTransform: 'uppercase',
    fontWeight: '600',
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

