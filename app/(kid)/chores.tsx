import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import {
  useChoreControllerGetKidChores,
  useChoreControllerSubmitChore,
} from "../../src/api/chores-management/chores-management";
import { useAuthControllerGetMe } from "../../src/api/authentication/authentication";
import { useAuthStore } from "../../src/store/useAuthStore";
import { CompactTaskCard } from "../../src/components/chores/CompactTaskCard";
import { CustomRefreshControl } from "../../src/components/ui/CustomRefreshControl";
import * as ImagePicker from "expo-image-picker";
import { useQueryClient } from "@tanstack/react-query";
import { getChoreControllerGetKidChoresQueryKey } from "../../src/api/chores-management/chores-management";
import { KidProfileHeader } from "../../src/components/profile/KidProfileHeader";
import { ensureUploadedUrl } from "../../src/api/upload";
import { Colors } from "../../src/constants/Colors";
import { ProofReviewModal } from "../../src/components/chores/ProofReviewModal";
import { useFocusEffect } from "expo-router";
import { TaskDetailModal } from "../../src/components/chores/TaskDetailModal";
import { isSameDay, isBefore, startOfDay } from "date-fns";
import {
  ChoreFilterTabs,
  TabOption,
} from "../../src/components/chores/ChoreFilterTabs";
import {
  registerForPushNotificationsAsync,
  sendLocalSystemNotification,
  syncDailyChoreAlarms,
} from "../../src/services/notificationService";
import { useSocket } from "../../src/hooks/useSocket";
import { Typography } from "../../src/constants/Typography";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";
import type { ChoreDto } from "../../src/api/chores-management/schemas";

export default function ChoresScreen() {
  const insets = useSafeAreaInsets();
  const { userId, name: authName, avatarUrl: authAvatarUrl } = useAuthStore();
  const queryClient = useQueryClient();

  // Call Me API for live Kid Profile
  const { data: meProfile, refetch: refetchMe } = useAuthControllerGetMe();
  const {
    data: chores,
    isLoading,
    refetch: refetchChores,
  } = useChoreControllerGetKidChores(userId || "");
  const { mutateAsync: submitChore } = useChoreControllerSubmitChore();

  useFocusEffect(
    useCallback(() => {
      refetchChores();
      refetchMe();
    }, [refetchChores, refetchMe]),
  );

  useEffect(() => {
    if (chores && Array.isArray(chores)) {
      syncDailyChoreAlarms(chores);
    }
  }, [chores]);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedChore, setSelectedChore] = useState<any>(null);
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [isProofPromptVisible, setIsProofPromptVisible] = useState(false);
  const [isAiFallbackNoticeVisible, setIsAiFallbackNoticeVisible] =
    useState(false);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Modal chi tiết nhiệm vụ (TaskDetailModal)
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailChore, setDetailChore] = useState<any>(null);

  // Realtime notification banner state (for in-app display)
  const [realtimeNotify, setRealtimeNotify] = useState<{
    visible: boolean;
    message: string;
  }>({
    visible: false,
    message: "",
  });

  const lastNotifiedRef = useRef<{ id: string; time: number } | null>(null);
  const { socket } = useSocket();

  // Register system notification permissions on mount
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  // Listen to realtime socket events for chores
  useEffect(() => {
    if (!socket) return;

    const refreshKidChores = () => {
      queryClient.invalidateQueries({
        queryKey: getChoreControllerGetKidChoresQueryKey(userId || ""),
      });
    };

    const handleChoreCreated = (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore_created]:", data);
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
        refreshKidChores();

        const now = Date.now();
        const notifyId = `${data.choreId || data.id || "chore"}_CREATED`;
        if (
          lastNotifiedRef.current &&
          lastNotifiedRef.current.id === notifyId &&
          now - lastNotifiedRef.current.time < 3000
        ) {
          console.log(
            "🔕 [SOCKET DEDUPED]: skipping duplicate chore_created notification",
          );
          return;
        }
        lastNotifiedRef.current = { id: notifyId, time: now };

        const notifyMsg =
          data.message ||
          `${data.kidName || "Bé"} ơi, ${data.parentName || "Phụ huynh"} vừa thêm nhiệm vụ mới hãy vào xem nhé`;

        setRealtimeNotify({
          visible: true,
          message: notifyMsg,
        });

        sendLocalSystemNotification("Nhiệm vụ mới! 🧹", notifyMsg, {
          choreId: data.choreId,
        });
      }
    };

    const handleChoreReviewed = async (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore_reviewed]:", data);
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
        refreshKidChores();

        // Đợi cập nhật số sao mới trên UI trước khi hiện thông báo
        if (data.status === "APPROVED") {
          await refetchMe();
        }

        const now = Date.now();
        const notifyId = `${data.choreId || data.id || "chore"}_${data.status || "REVIEWED"}`;
        if (
          lastNotifiedRef.current &&
          lastNotifiedRef.current.id === notifyId &&
          now - lastNotifiedRef.current.time < 3000
        ) {
          console.log(
            "🔕 [SOCKET DEDUPED]: skipping duplicate chore_reviewed notification",
          );
          return;
        }
        lastNotifiedRef.current = { id: notifyId, time: now };

        if (data.status === "REJECTED") {
          const notifyMsg = `Phụ huynh yêu cầu làm lại: "${data.title}". Lời nhắn: ${data.feedback || "Cố gắng làm tốt hơn nhé!"}`;
          setRealtimeNotify({
            visible: true,
            message: notifyMsg,
          });
          sendLocalSystemNotification("Yêu cầu làm lại! 🔄", notifyMsg, {
            choreId: data.choreId,
          });
        } else if (data.status === "APPROVED") {
          // Đã await refetchMe() ở trên để UI cộng sao liền
          const notifyMsg = `Phụ huynh đã duyệt việc "${data.title}" +${data.starsAwarded || 0} sao! 🌟`;
          setRealtimeNotify({
            visible: true,
            message: notifyMsg,
          });
          sendLocalSystemNotification("Được duyệt! 🎉", notifyMsg, {
            choreId: data.choreId,
          });
        }
      }
    };

    const handleChoreUpdate = (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore update]:", data);
      if (!data || !data.kidId || data.kidId === userId) {
        refreshKidChores();
      }
    };

    const handleChoreAlarm = (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore_alarm]:", data);
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
        refreshKidChores();
        const notifyMsg =
          data.message ||
          `Nhiệm vụ "${data.title || "Việc nhà"}" đang chờ bé hoàn thành để nhận sao đấy!`;

        setRealtimeNotify({
          visible: true,
          message: notifyMsg,
        });
        sendLocalSystemNotification("⏰ Đến giờ làm việc rồi! ⭐", notifyMsg, {
          choreId: data.choreId,
        });
      }
    };

    socket.on("chore_created", handleChoreCreated);
    socket.on("chore_reviewed", handleChoreReviewed);
    socket.on("chore_accepted", handleChoreUpdate);
    socket.on("chore_submitted", handleChoreUpdate);
    socket.on("chore_updated", handleChoreUpdate);
    socket.on("chore_deleted", handleChoreUpdate);
    socket.on("chore_alarm", handleChoreAlarm);

    return () => {
      socket.off("chore_created", handleChoreCreated);
      socket.off("chore_reviewed", handleChoreReviewed);
      socket.off("chore_accepted", handleChoreUpdate);
      socket.off("chore_submitted", handleChoreUpdate);
      socket.off("chore_updated", handleChoreUpdate);
      socket.off("chore_deleted", handleChoreUpdate);
      socket.off("chore_alarm", handleChoreAlarm);
    };
  }, [socket, userId, queryClient]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.all([refetchMe(), refetchChores()]).finally(() =>
      setRefreshing(false),
    );
  }, [refetchMe, refetchChores]);

  const userObj = (meProfile as any)?.data || meProfile;
  const kidName = userObj?.name || userObj?.fullName || authName || "Bé";
  const kidPoints =
    userObj?.starBalance ?? userObj?.stars ?? userObj?.points ?? 0;
  const kidAvatar = userObj?.avatarUrl || authAvatarUrl || undefined;

  const handleLaunchCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Quyền Camera",
        "Vui lòng cấp quyền camera trong Cài đặt để chụp minh chứng!",
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true, // Native Crop enabled!
      quality: 0.5, // Compress image to save bandwidth
    });

    if (!result.canceled && result.assets[0]?.uri) {
      return result.assets[0].uri;
    }
    return null;
  };

  const handleTaskPress = (task: any) => {
    setDetailChore(task);
    setDetailModalVisible(true);
  };

  const handleCompleteTask = async (task: any) => {
    if (!task) return;
    const isProofRequired = !!(task.requireProof || task.requireImageProof);
    if (isProofRequired) {
      setDetailModalVisible(false);
      setSelectedChore(task);
      // Tránh mở hai React Native Modal cùng lúc khi đóng chi tiết nhiệm vụ.
      setTimeout(() => setIsProofPromptVisible(true), 350);
    } else {
      try {
        setIsSubmittingProof(true);
        await submitChore({
          id: task.id,
          data: {},
        });
        setDetailModalVisible(false);
        setShowSuccess(true);
        queryClient.invalidateQueries({
          queryKey: getChoreControllerGetKidChoresQueryKey(userId || ""),
        });
        refetchMe();
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (error) {
        Alert.alert("Lỗi", "Không thể hoàn thành nhiệm vụ. Vui lòng thử lại!");
      } finally {
        setIsSubmittingProof(false);
      }
    }
  };

  const handleConfirmProof = () => {
    setIsProofPromptVisible(false);
    // Đợi sheet đóng trước khi mở camera native.
    setTimeout(async () => {
      const uri = await handleLaunchCamera();
      if (uri) {
        setProofUri(uri);
        setIsReviewModalVisible(true);
      } else {
        setSelectedChore(null);
      }
    }, 350);
  };

  const handleRetakeProof = async () => {
    const uri = await handleLaunchCamera();
    if (uri) {
      setProofUri(uri);
    }
  };

  const handleSubmitProof = async () => {
    if (!selectedChore || !proofUri) return;
    try {
      setIsSubmittingProof(true);
      const cdnProofUrl = await ensureUploadedUrl(proofUri, "chores", {
        category: "chore_proof",
        targetUserId: userId || selectedChore.kidId,
        choreId: selectedChore.id,
      });
      const submittedChore = await submitChore({
        id: selectedChore.id,
        data: { proofImageUrl: cdnProofUrl },
      });
      const kidChoresKey = getChoreControllerGetKidChoresQueryKey(userId || "");
      queryClient.setQueryData<ChoreDto[]>(kidChoresKey, (current) =>
        current?.map((chore) =>
          chore.id === submittedChore.id
            ? { ...chore, ...submittedChore }
            : chore,
        ),
      );
      const needsParentReview =
        !!selectedChore.aiReview &&
        !!selectedChore.aiChoreType &&
        submittedChore.status === "WAITING_APPROVAL";
      setIsReviewModalVisible(false);
      setSelectedChore(null);
      setProofUri(null);
      if (needsParentReview) {
        // Đóng modal xem ảnh trước khi mở thông báo kết quả.
        setTimeout(() => setIsAiFallbackNoticeVisible(true), 350);
      } else {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
      queryClient.invalidateQueries({
        queryKey: kidChoresKey,
      });
      refetchMe();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể nộp minh chứng. Vui lòng thử lại!");
    } finally {
      setIsSubmittingProof(false);
    }
  };

  const [activeTab, setActiveTab] = useState<
    "PENDING" | "ACCEPTED" | "COMPLETED"
  >("PENDING");

  const checkIsDateMatch = (chore: any, targetDate: Date) => {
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

  // Helper: Khi xem ngày mới khác với ngày tạo/hoàn thành của nhiệm vụ lặp lại, trạng thái hiệu lực phải là "PENDING" (task mới chưa làm)
  const getEffectiveChore = (chore: any, targetDate: Date) => {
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

  const allKidChores = chores && chores.length > 0 ? chores : [];
  const rawChores = allKidChores
    .filter((c: any) => {
      const targetDate = new Date();
      // Nếu đây là bản ghi Instance (thực tế từ DB)
      if (c.baseChoreId) {
        return isSameDay(new Date(c.dueDate), targetDate);
      }

      // Nếu đây là bản ghi Template lặp lại
      if (Array.isArray(c.repeatSchedule) && c.repeatSchedule.length > 0) {
        // Nếu đã có bản ghi Instance của Template này cho ngày hôm nay, ưu tiên hiển thị bản ghi Instance
        const hasInstanceToday = allKidChores.some(
          (inst: any) =>
            inst.baseChoreId === c.id &&
            inst.dueDate &&
            isSameDay(new Date(inst.dueDate), targetDate),
        );
        if (hasInstanceToday) return false;

        return checkIsDateMatch(c, targetDate);
      }

      return checkIsDateMatch(c, targetDate);
    })
    .map((c: any) => getEffectiveChore(c, new Date()));
  const activeTasks = rawChores.filter(
    (c: any) => c.status === "PENDING" || c.status === "REJECTED",
  );

  // Ma trận ưu tiên thứ tự từ trên xuống dưới:
  // 1. REJECTED (Cần làm lại) -> HÀNG ĐẦU
  // 2. PENDING (Đang chờ làm) -> THỨ HAI
  // 3. WAITING_APPROVAL (Đã nộp, chờ duyệt) -> DƯỚI
  // 4. APPROVED (Đã duyệt & tặng sao) -> DƯỚI CÙNG
  const STATUS_PRIORITY: Record<string, number> = {
    REJECTED: 0,
    PENDING: 1,
    WAITING_APPROVAL: 2,
    APPROVED: 3,
  };

  const displayTasks = [...rawChores].sort((a: any, b: any) => {
    const priorityA = STATUS_PRIORITY[a.status] ?? 99;
    const priorityB = STATUS_PRIORITY[b.status] ?? 99;
    return priorityA - priorityB;
  });

  return (
    <View style={styles.container}>
      {/* Header Profile + Title + Tabs wrapped with bottom border */}
      <View className="bg-[#F8FAFC] border-b border-[#E2E8F0] pb-1">
        <KidProfileHeader
          kidId={userObj?.id}
          name={kidName}
          points={kidPoints}
          imageUrl={kidAvatar}
          style={{ paddingTop: Math.max(insets.top, 16), paddingBottom: 8 }}
        />

        {/* Main Header Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>Nhiệm Vụ Hôm Nay</Text>
        </View>
      </View>

      {/* Chore List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollArea}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <CustomRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color={Colors.parent.primary}
            style={{ marginTop: 40 }}
          />
        ) : displayTasks.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <LottieView
              source={require("../../assets/lottie/empty_state.json")}
              autoPlay
              loop
              style={{ width: 240, height: 240 }}
            />
            <Text style={styles.emptyText}>
              Hiện chưa có nhiệm vụ nào hôm nay con nhé!
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {(() => {
              const morningTasks: any[] = [];
              const afternoonTasks: any[] = [];
              const eveningTasks: any[] = [];
              const anytimeTasks: any[] = [];

              displayTasks.forEach((task: any) => {
                const tod = task.timeOfDay || "ANYTIME";
                if (tod === "MORNING") {
                  morningTasks.push(task);
                } else if (tod === "AFTERNOON") {
                  afternoonTasks.push(task);
                } else if (tod === "EVENING") {
                  eveningTasks.push(task);
                } else if (task.alarmTime) {
                  const hour = parseInt(task.alarmTime.split(":")[0], 10);
                  if (hour < 12) morningTasks.push(task);
                  else if (hour < 18) afternoonTasks.push(task);
                  else eveningTasks.push(task);
                } else {
                  anytimeTasks.push(task);
                }
              });

              const checkIsOverdue = (
                dueDateStr: string | undefined,
                alarmTime: string | undefined,
              ) => {
                if (!dueDateStr) return false;
                const dueDate = new Date(dueDateStr);
                const today = new Date();
                if (isBefore(startOfDay(dueDate), startOfDay(today)))
                  return true;
                if (isSameDay(dueDate, today)) {
                  if (!alarmTime) return false;
                  const [alarmHour, alarmMinute] = alarmTime
                    .split(":")
                    .map(Number);
                  const currentHour = today.getHours();
                  const currentMinute = today.getMinutes();
                  if (currentHour > alarmHour) return true;
                  if (currentHour === alarmHour && currentMinute > alarmMinute)
                    return true;
                  return false;
                }
                return false;
              };

              const renderTaskItem = (task: any) => {
                const taskTime = task.alarmTime ? task.alarmTime : undefined;
                const isOverdue = checkIsOverdue(task.dueDate, task.alarmTime);
                const isCompleted =
                  task.status === "APPROVED" ||
                  task.status === "COMPLETED" ||
                  task.status === "SUBMITTED" ||
                  task.status === "WAITING_APPROVAL";

                return (
                  <CompactTaskCard
                    key={task.id}
                    title={task.title}
                    points={task.reward || task.starsReward || 0}
                    time={taskTime}
                    isOverdue={isOverdue}
                    imageUrl={task.imageUrl}
                    status={task.status}
                    reviewSource={task.reviewSource}
                    isCompleted={isCompleted}
                    requireProof={!!task.requireProof}
                    isVoiceOverEnabled={!!userObj?.isVoiceOver}
                    selectable={true}
                    onSelect={() => handleCompleteTask(task)}
                    onPress={() => handleTaskPress(task)}
                  />
                );
              };

              const renderSection = (
                title: string,
                icon: any,
                tasks: any[],
              ) => {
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
                  {renderSection("BUỔI SÁNG", "sun", morningTasks)}
                  {renderSection("BUỔI CHIỀU", "sun", afternoonTasks)}
                  {renderSection("BUỔI TỐI", "moon", eveningTasks)}
                  {renderSection("BẤT CỨ LÚC NÀO", "refresh-ccw", anytimeTasks)}
                </>
              );
            })()}
          </View>
        )}
      </ScrollView>

      {/* Task Detail Modal */}
      <TaskDetailModal
        visible={detailModalVisible}
        chore={detailChore}
        role="KID"
        onClose={() => {
          setDetailModalVisible(false);
          setDetailChore(null);
        }}
        onComplete={() => handleCompleteTask(detailChore)}
        isProcessing={isSubmittingProof}
      />

      {/* Proof confirmation */}
      <ConfirmBottomSheet
        visible={isProofPromptVisible}
        title="Yêu cầu minh chứng 📸"
        message="Nhiệm vụ này cần chụp ảnh minh chứng gửi cho Bố/Mẹ duyệt. Con có muốn mở camera chụp ngay không?"
        cancelLabel="Để sau"
        confirmLabel="Chụp ảnh ngay"
        onCancel={() => {
          setIsProofPromptVisible(false);
          setSelectedChore(null);
        }}
        onConfirm={handleConfirmProof}
      />

      {/* Proof Review Modal */}
      <ProofReviewModal
        visible={isReviewModalVisible}
        taskTitle={selectedChore?.title || ""}
        starsReward={selectedChore?.starsReward || selectedChore?.reward || 0}
        proofUri={proofUri}
        isSubmitting={isSubmittingProof}
        isAiReview={
          !!selectedChore?.requireProof &&
          !!selectedChore?.aiReview &&
          !!selectedChore?.aiChoreType
        }
        onRetake={handleRetakeProof}
        onSubmit={handleSubmitProof}
        onClose={() => {
          setIsReviewModalVisible(false);
          setProofUri(null);
          setSelectedChore(null);
        }}
      />

      <ConfirmBottomSheet
        visible={isAiFallbackNoticeVisible}
        title="Cần phụ huynh kiểm tra"
        message="Minh chứng được chuyển cho phụ huynh kiểm tra!"
        confirmLabel="Đóng"
        confirmOnly
        onCancel={() => setIsAiFallbackNoticeVisible(false)}
        onConfirm={() => setIsAiFallbackNoticeVisible(false)}
      />

      {/* Success Celebration Overlay */}
      {showSuccess && (
        <View style={styles.successOverlay}>
          <LottieView
            source={require("../../assets/lottie/celebration.json")}
            autoPlay
            loop={false}
            style={{ width: 280, height: 280 }}
          />
          <Text style={styles.successText}>
            Giỏi quá! Đã hoàn thành nhiệm vụ 🌟
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  mainTitle: {
    ...Typography.h1,
    color: Colors.parent.text,
    fontSize: 26,
    marginTop: 0,
  },
  tabsContainer: {
    paddingVertical: 8,
    marginBottom: 8,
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
    backgroundColor: "#F1F5F9",
    gap: 6,
  },
  tabItemActive: {
    backgroundColor: Colors.parent.primary, // Lime Green
  },
  tabText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#FFFFFF",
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
  scrollArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
    textAlign: "center",
  },
  list: {
    gap: 16,
    paddingTop: 8,
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#94A3B8",
    letterSpacing: 0.5,
  },
  successOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  successText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 16,
    textAlign: "center",
  },
});
