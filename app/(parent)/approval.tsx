import { useTranslation } from "../../src/i18n/useTranslation";
import { assignedChoreTitle } from "../../src/i18n/catalog";
import { choreSections } from "../../src/utils/chore-sections";
import {
  choreWindow,
  instanceIds,
  useChoreToday,
} from "../../src/hooks/use-chore-day";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SectionList,
  Alert,
  BackHandler,
} from "react-native";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import LottieView from "lottie-react-native";
import { CompactTaskCard } from "../../src/components/chores/CompactTaskCard";
import { CustomRefreshControl } from "../../src/components/ui/CustomRefreshControl";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import {
  useChoreControllerGetFamilyChores,
  useChoreControllerReviewChore,
  useChoreControllerDeleteChore,
  useChoreControllerGetTemplates,
  getChoreControllerGetFamilyChoresQueryKey,
} from "../../src/api/chores-management/chores-management";
import { findChoreTemplateIcon } from "../../src/constants/ChoreTemplate";
import * as Haptics from "expo-haptics";
import { WeekCalendarStrip } from "../../src/components/chores/WeekCalendarStrip";
import { isSameDay, isBefore, startOfDay } from "date-fns";
import { useFocusEffect } from "expo-router";
import {
  useFamilyControllerGetFamilyDetails,
  getFamilyControllerGetFamilyDetailsQueryKey,
} from "../../src/api/family-management/family-management";
import { APP_ROLES } from "../../src/store/useAuthStore";
import { CreateTaskModal } from "../../src/components/chores/CreateTaskModal";
import { EditTaskModal } from "../../src/components/chores/EditTaskModal";
import { TaskDetailModal } from "../../src/components/chores/TaskDetailModal";
import { OnboardingInviteModal } from "../../src/components/onboarding/OnboardingInviteModal";
import { useSocket } from "../../src/hooks/useSocket";
import { useQueryClient } from "@tanstack/react-query";
import { ProfileHeader } from "../../src/components/profile/ProfileHeader";
import { useFamilyStore } from "../../src/store/useFamilyStore";
import { ProfileSwitcherModal } from "../../src/components/profile/ProfileSwitcherModal";
import {
  ChoreFilterTabs,
  TabOption,
} from "../../src/components/chores/ChoreFilterTabs";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ApprovalScreen() {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const today = useChoreToday();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const queryClient = useQueryClient();
  const {
    data: chores,
    isError: choreLoadError,
    isLoading,
    refetch,
  } = useChoreControllerGetFamilyChores(choreWindow(selectedDate));
  const { data: todayChores } = useChoreControllerGetFamilyChores(
    choreWindow(today),
  );
  const { data: choreTemplates } = useChoreControllerGetTemplates({
    query: { staleTime: 5 * 60 * 1000 },
  });
  const { data: family, refetch: refetchFamily } =
    useFamilyControllerGetFamilyDetails();
  const reviewMutation = useChoreControllerReviewChore();
  const deleteMutation = useChoreControllerDeleteChore();

  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"PENDING" | "APPROVAL" | "ALL">(
    "ALL",
  );
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { selectedKidId, setSelectedKidId } = useFamilyStore();
  const pendingOnboardingInvite = useFamilyStore(
    (state) => state.pendingOnboardingInvite,
  );
  const setPendingOnboardingInvite = useFamilyStore(
    (state) => state.setPendingOnboardingInvite,
  );
  const [showOnboardingInvite, setShowOnboardingInvite] = useState(false);

  const [selectedTaskForEdit, setSelectedTaskForEdit] = useState<any>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // Modal chi tiết nhiệm vụ
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailChore, setDetailChore] = useState<any>(null);

  const { socket } = useSocket();

  useFocusEffect(
    React.useCallback(() => {
      if (!pendingOnboardingInvite) return;

      // Give the focused Tasks screen a frame to render before presenting the sheet.
      let modalFrame: number | undefined;
      const screenFrame = requestAnimationFrame(() => {
        modalFrame = requestAnimationFrame(() => setShowOnboardingInvite(true));
      });

      return () => {
        cancelAnimationFrame(screenFrame);
        if (modalFrame !== undefined) cancelAnimationFrame(modalFrame);
      };
    }, [pendingOnboardingInvite]),
  );

  useFocusEffect(
    React.useCallback(() => {
      for (const key of [
        getChoreControllerGetFamilyChoresQueryKey(choreWindow(selectedDate)),
        getChoreControllerGetFamilyChoresQueryKey(choreWindow(today)),
        getFamilyControllerGetFamilyDetailsQueryKey(),
      ]) {
        const state = queryClient.getQueryState(key);
        if (
          state &&
          state.fetchStatus === "idle" &&
          Date.now() - state.dataUpdatedAt > 15000
        )
          void queryClient.invalidateQueries({ queryKey: key, exact: true });
      }

      const onBackPress = () => {
        return true; // Vô hiệu hóa nút Back phần cứng Android để không bị thoát về Onboarding
      };
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );
      return () => subscription.remove();
    }, [queryClient, selectedDate, today]),
  );

  const refreshTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshFamilyChores = React.useCallback(() => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      void queryClient.invalidateQueries({
        queryKey: getChoreControllerGetFamilyChoresQueryKey(),
      });
      void queryClient.invalidateQueries({
        queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
      });
      refreshTimer.current = null;
    }, 100);
  }, [queryClient]);

  React.useEffect(
    () => () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    },
    [],
  );
  React.useEffect(() => {
    if (!socket) return;
    socket.on("connect", refreshFamilyChores);
    socket.on("chore_created", refreshFamilyChores);
    socket.on("chore_reviewed", refreshFamilyChores);
    socket.on("chore_accepted", refreshFamilyChores);
    socket.on("chore_submitted", refreshFamilyChores);
    socket.on("chore_updated", refreshFamilyChores);
    socket.on("chore_deleted", refreshFamilyChores);

    return () => {
      socket.off("connect", refreshFamilyChores);
      socket.off("chore_created", refreshFamilyChores);
      socket.off("chore_reviewed", refreshFamilyChores);
      socket.off("chore_accepted", refreshFamilyChores);
      socket.off("chore_submitted", refreshFamilyChores);
      socket.off("chore_updated", refreshFamilyChores);
      socket.off("chore_deleted", refreshFamilyChores);
    };
  }, [socket, refreshFamilyChores]);

  const mockChildren = [
    { id: "1", name: "Bé Bo", points: 0, tasksCount: 2, avatarEmoji: "👦🏻" },
  ];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    Promise.all([refetch(), refetchFamily()]).finally(() =>
      setRefreshing(false),
    );
  }, [refetch, refetchFamily]);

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
      t("chores.quickApprove"),
      t("chores.approveConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.ok"),
          onPress: () => {
            onConfirm();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            reviewMutation.mutate(
              { id, data: { status: "APPROVED" } }, // Assuming 'APPROVED' is the status in ReviewChoreDtoStatus
              {
                onSuccess: () => {
                  refreshFamilyChores();
                },
              },
            );
          },
        },
      ],
    );
  };

  const handleApproveTask = (chore: any) => {
    if (!chore) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    reviewMutation.mutate(
      { id: chore.id, data: { status: "APPROVED" } },
      {
        onSuccess: () => {
          refreshFamilyChores();
          setDetailModalVisible(false);
        },
      },
    );
  };

  const handleRejectTask = (chore: any, feedback?: string) => {
    if (!chore) return;
    reviewMutation.mutate(
      {
        id: chore.id,
        data: {
          status: "REJECTED",
          parentFeedback:
            feedback || "Nhiệm vụ chưa đạt yêu cầu, con làm lại nhé!",
        },
      },
      {
        onSuccess: () => {
          refreshFamilyChores();
          setDetailModalVisible(false);
          Alert.alert(
            t("chores.redoRequested"),
            t("chores.redoSent"),
          );
        },
      },
    );
  };

  // Safe mapping arrays

  const rawChores = chores && chores.length > 0 ? chores : [];

  // Helper kiểm tra trùng khớp ngày cho cả công việc 1 lần và công việc lặp lại
  const checkIsDateMatch = (chore: any, targetDate: Date) => {
    // Nếu nhiệm vụ đang ở trạng thái chờ duyệt hoặc bị từ chối, giữ nguyên để Phụ huynh duyệt
    if (chore.status === "WAITING_APPROVAL" || chore.status === "REJECTED") {
      return true;
    }

    if (!chore.dueDate) return true;

    const taskStartDate = startOfDay(new Date(chore.dueDate));
    const currentTargetDate = startOfDay(targetDate);

    // Không hiển thị nhiệm vụ trước ngày bắt đầu (dueDate)
    if (isBefore(currentTargetDate, taskStartDate)) {
      return false;
    }

    // Nếu có lịch lặp lại (repeatSchedule: Mỗi ngày hoặc Ngày cụ thể)
    if (
      Array.isArray(chore.repeatSchedule) &&
      chore.repeatSchedule.length > 0
    ) {
      const DAY_CODE_MAP: Record<number, string> = {
        0: "SUN",
        1: "MON",
        2: "TUE",
        3: "WED",
        4: "THU",
        5: "FRI",
        6: "SAT",
      };
      const selectedDayCode = DAY_CODE_MAP[targetDate.getDay()];
      return chore.repeatSchedule.includes(selectedDayCode);
    }

    // Nhiệm vụ 1 lần -> kiểm tra đúng ngày dueDate
    return isSameDay(new Date(chore.dueDate), targetDate);
  };

  // Helper: Khi xem các ngày tiếp theo/trước đó khác với ngày tạo/hoàn thành của nhiệm vụ lặp lại ("Mỗi ngày" / "Ngày cụ thể"), trạng thái cho ngày đó phải là "PENDING" (task mới chưa hoàn thành)
  const getEffectiveChore = (chore: any, targetDate: Date) => {
    // Nếu nhiệm vụ đang ở trạng thái chờ duyệt hoặc bị từ chối, giữ nguyên trạng thái thực tế
    if (chore.status === "WAITING_APPROVAL" || chore.status === "REJECTED") {
      return chore;
    }

    if (
      Array.isArray(chore.repeatSchedule) &&
      chore.repeatSchedule.length > 0 &&
      chore.dueDate &&
      !isSameDay(new Date(chore.dueDate), targetDate)
    ) {
      return {
        ...chore,
        status: "PENDING",
      };
    }
    return chore;
  };

  // Lọc nhiệm vụ theo bé hiện tại được chọn và theo ngày được chọn trên Lịch (Mô hình Template & Instance)
  const selectedInstances = React.useMemo(
    () => instanceIds(chores || [], selectedDate),
    [chores, selectedDate],
  );
  const todayInstances = React.useMemo(
    () => instanceIds(todayChores || [], today),
    [todayChores, today],
  );
  const safeChores = React.useMemo(
    () =>
      rawChores
        .filter((c: any) => {
          const isKidMatch = currentKid?.id
            ? !c.kidId || c.kidId === currentKid.id
            : true;
          if (!isKidMatch) return false;

          // Nếu đây là bản ghi Instance (thực tế từ DB)
          if (c.baseChoreId) {
            return isSameDay(new Date(c.dueDate), selectedDate);
          }

          // Nếu đây là bản ghi Template lặp lại
          if (Array.isArray(c.repeatSchedule) && c.repeatSchedule.length > 0) {
            // Nếu đã có bản ghi Instance của Template này cho ngày selectedDate, ưu tiên hiển thị bản ghi Instance
            const hasInstanceToday = selectedInstances.has(c.id);
            if (hasInstanceToday) return false;

            return checkIsDateMatch(c, selectedDate);
          }

          // Nhiệm vụ 1 lần thông thường
          return checkIsDateMatch(c, selectedDate);
        })
        .map((c: any) => getEffectiveChore(c, selectedDate)),
    [chores, currentKid?.id, selectedDate, selectedInstances],
  );

  // Ma trận ưu tiên thứ tự từ trên xuống dưới cho Phụ huynh:
  // 1. REJECTED (Bị từ chối/yêu cầu làm lại) -> HÀNG ĐẦU (#1)
  // 2. PENDING (Đang chờ làm) -> THỨ HAI (#2)
  // 3. WAITING_APPROVAL (Cần duyệt) -> PHÍA DƯỚI (#3)
  // 4. APPROVED (Đã duyệt & tặng sao) -> DƯỚI CÙNG (#4)
  const STATUS_PRIORITY: Record<string, number> = {
    REJECTED: 0,
    PENDING: 1,
    WAITING_APPROVAL: 2,
    APPROVED: 3,
  };

  const sortChoresByPriority = (tasks: any[]) =>
    [...tasks].sort((a: any, b: any) => {
      const priorityA = STATUS_PRIORITY[a.status] ?? 99;
      const priorityB = STATUS_PRIORITY[b.status] ?? 99;
      return priorityA - priorityB;
    });

  const activeTasks = sortChoresByPriority(
    safeChores.filter(
      (c: any) => c.status === "PENDING" || c.status === "REJECTED",
    ),
  );
  const approvalTasks = sortChoresByPriority(
    safeChores.filter((c: any) => c.status === "WAITING_APPROVAL"),
  );
  const visibleAllChores = sortChoresByPriority(safeChores);

  let displayTasks = activeTasks;
  if (activeTab === "PENDING") displayTasks = activeTasks;
  if (activeTab === "APPROVAL") displayTasks = approvalTasks;
  if (activeTab === "ALL") displayTasks = visibleAllChores;

  // Tính số nhiệm vụ hạn hôm nay cho từng bé trong ProfileSwitcherModal
  const countByKid = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of todayChores || []) {
      if (c.status === "APPROVED") continue;
      const visible = c.baseChoreId
        ? isSameDay(new Date(c.dueDate), today)
        : !(c.repeatSchedule?.length && todayInstances.has(c.id)) &&
          checkIsDateMatch(c, today);
      if (visible) counts.set(c.kidId, (counts.get(c.kidId) ?? 0) + 1);
    }
    return counts;
  }, [todayChores, today, todayInstances]);
  const childrenListData = kids.map((k: any) => {
    const count = countByKid.get(k.id) ?? 0;
    return {
      id: k.id,
      name: k.name || "Bé",
      points: k.starBalance || k.points || 0,
      tasksCount: count,
      imageUrl: k.avatarUrl,
    };
  });

  const parentTabs: TabOption[] = [
    { key: "ALL", title: t("common.all"), count: visibleAllChores.length },
    { key: "PENDING", title: t("chores.title"), count: activeTasks.length },
    { key: "APPROVAL", title: t("chores.needsApproval"), count: approvalTasks.length },
  ];

  const checkIsOverdue = (
    dueDateStr: string | undefined,
    alarmTime: string | undefined,
  ) => {
    if (!dueDateStr) return false;
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    if (isBefore(startOfDay(dueDate), startOfDay(today))) return true;
    if (isSameDay(dueDate, today)) {
      if (!alarmTime) return false;
      const [alarmHour, alarmMinute] = alarmTime.split(":").map(Number);
      const currentHour = today.getHours();
      const currentMinute = today.getMinutes();
      if (currentHour > alarmHour) return true;
      if (currentHour === alarmHour && currentMinute > alarmMinute) return true;
      return false;
    }
    return false;
  };

  const renderTaskItem = (task: any) => {
    const taskTime = task.alarmTime ? task.alarmTime : undefined;
    const needsApproval =
      task.status === "WAITING_APPROVAL" || task.status === "SUBMITTED";
    const isOverdue = checkIsOverdue(task.dueDate, task.alarmTime);

    const isPending = task.status === "PENDING";
    const canEdit = isPending;

    return (
      <CompactTaskCard
        key={task.id}
        title={assignedChoreTitle(language, task)}
        points={task.reward || task.starsReward || 0}
        time={taskTime}
        isOverdue={isOverdue}
        imageUrl={
          task.imageUrl || findChoreTemplateIcon(choreTemplates, task.title)
        }
        status={task.status}
        reviewSource={task.reviewSource}
        isCompleted={task.status === "APPROVED"}
        requireProof={!!task.requireProof}
        isVoiceOverEnabled={!!(currentKid as any)?.isVoiceOver}
        selectable={needsApproval && activeTab === "APPROVAL"}
        onSelect={
          needsApproval
            ? (onConfirm) => handleQuickApprove(task.id, onConfirm)
            : undefined
        }
        onPress={() => {
          if (needsApproval || !canEdit) {
            setDetailChore(task);
            setDetailModalVisible(true);
          } else {
            const template = task.baseChoreId
              ? chores?.find(
                  (candidate: any) => candidate.id === task.baseChoreId,
                )
              : null;
            setSelectedTaskForEdit(
              template
                ? { ...task, repeatSchedule: template.repeatSchedule }
                : task,
            );
            setIsEditModalVisible(true);
          }
        }}
      />
    );
  };

  return (
    <ParentScreen noScroll={true}>
      <View className="-mx-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <ProfileHeader
          kidId={currentKid?.id}
          name={currentKid?.name || "Bé Bo"}
          points={currentKid?.starBalance || currentKid?.points || 0}
          imageUrl={currentKid?.avatarUrl}
          onPressProfile={() => setIsProfileModalVisible(true)}
          theme={{ pillBg: "#FFF", textColor: "#000", iconColor: "#000" }}
        />

        {/* Calendar Header */}
        <View className="flex-row items-center justify-center my-3 px-4 relative h-8">
          {!isSameDay(selectedDate, new Date()) &&
            (isBefore(startOfDay(selectedDate), startOfDay(new Date())) ? (
              <TouchableOpacity
                className="absolute right-4"
                onPress={() => setSelectedDate(new Date())}
              >
                <View className="flex-row items-center gap-1">
                  <Text className="text-[#FF9800] font-bold text-lg">
                    {t("common.today")}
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
                    {t("common.today")}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          <Text className="text-black font-bold text-lg">
            {isSameDay(selectedDate, new Date())
              ? `${t("common.today")}, ${selectedDate.toLocaleDateString(language, { day: "numeric", month: "short" })}`
              : selectedDate.toLocaleDateString(language, { weekday: "short", day: "numeric", month: "short" })}
          </Text>
        </View>

        {/* Week Calendar */}
        <View className="bg-[#F8FAFC]">
          <WeekCalendarStrip
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </View>

        {/* Reusable Chore Filter Tabs */}
        <ChoreFilterTabs
          tabs={parentTabs}
          activeTab={activeTab}
          onTabChange={(key) => setActiveTab(key as any)}
        />
      </View>

      <SectionList
        showsVerticalScrollIndicator={false}
        className="flex-1 -mx-4 px-4 pt-4 bg-[#F1F5F9]"
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <CustomRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        sections={choreSections(displayTasks)}
        keyExtractor={(item: any) => item.id}
        stickySectionHeadersEnabled={false}
        renderItem={({ item }) => renderTaskItem(item)}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t(section.title)}</Text>
            <Feather name={section.icon} size={14} color="#94A3B8" />
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator
              size="large"
              color={Colors.parent.primary}
              style={{ marginTop: 40 }}
            />
          ) : choreLoadError ? (
            <Text
              accessibilityRole="button"
              onPress={onRefresh}
              style={styles.emptyText}
            >
              {t("chores.loadError")}
            </Text>
          ) : (
            <View style={styles.emptyStateContainer}>
              <LottieView
                source={require("../../assets/lottie/empty_state.json")}
                autoPlay
                loop
                style={{ width: 240, height: 240 }}
              />
              <Text style={styles.emptyText}>{t("chores.parentEmpty")}</Text>
            </View>
          )
        }
      />

      {/* FAB - Thêm nhiệm vụ */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Feather name="plus" size={32} color="#FFF" />
      </TouchableOpacity>

      {/* Modals */}
      {showOnboardingInvite && pendingOnboardingInvite && (
        <OnboardingInviteModal
          visible
          kidId={pendingOnboardingInvite.kidId}
          kidName={pendingOnboardingInvite.kidName}
          onDone={() => {
            setShowOnboardingInvite(false);
            setPendingOnboardingInvite(null);
          }}
        />
      )}
      <CreateTaskModal
        visible={modalVisible}
        initialKidId={currentKid?.id}
        onClose={() => {
          setModalVisible(false);
          refreshFamilyChores(); // Refresh list after adding
        }}
      />

      <EditTaskModal
        visible={isEditModalVisible}
        task={selectedTaskForEdit}
        selectedDate={selectedDate}
        initialKidId={currentKid?.id}
        onClose={() => {
          setIsEditModalVisible(false);
          setSelectedTaskForEdit(null);
          refreshFamilyChores(); // Refresh list after editing/deleting
        }}
      />

      <TaskDetailModal
        visible={detailModalVisible}
        chore={detailChore}
        role="PARENT"
        onClose={() => {
          setDetailModalVisible(false);
          setDetailChore(null);
        }}
        onApprove={() => handleApproveTask(detailChore)}
        onReject={(feedback) => handleRejectTask(detailChore, feedback)}
        isProcessing={reviewMutation.isPending}
      />

      <ProfileSwitcherModal
        visible={isProfileModalVisible}
        onClose={() => setIsProfileModalVisible(false)}
        childrenList={
          childrenListData.length > 0 ? childrenListData : mockChildren
        }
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
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 8,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "transparent",
    gap: 6,
  },
  tabItemActive: {
    backgroundColor: "#8CC63F", // Green primary
  },
  tabText: {
    ...Typography.bodyMedium,
    color: "#64748B", // Slate 500
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#FFFFFF", // White
    fontWeight: "bold",
  },
  badge: {
    backgroundColor: "#EF4444",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  list: {
    paddingBottom: 20,
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
    paddingLeft: 4,
  },
  sectionTitle: {
    ...Typography.bodySmall,
    color: "#64748B", // Slate 500
    textTransform: "uppercase",
    fontWeight: "600",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#8CC63F", // Green primary
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#8CC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 100,
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
    textAlign: "center",
  },
});
