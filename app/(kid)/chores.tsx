import {
  translateCurrent,
  useTranslation,
} from "../../src/i18n/useTranslation";
import { assignedChoreTitle } from "../../src/i18n/catalog";
import { getLanguage } from "../../src/i18n/locale";
import { choreSections } from "../../src/utils/chore-sections";
import { proofOutcome } from "../../src/utils/proof-outcome";
import { useAuthControllerGetMe } from "../../src/api/profile-settings/profile-settings";
import {
  choreWindow,
  instanceIds,
  useChoreToday,
} from "../../src/hooks/use-chore-day";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  ActivityIndicator,
  Alert,
  AppState,
  Platform,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import {
  useChoreControllerGetKidChores,
  useChoreControllerGetTemplates,
  useChoreControllerSubmitChore,
} from "../../src/api/chores-management/chores-management";
import { findChoreTemplateIcon } from "../../src/constants/ChoreTemplate";
import { useAuthStore } from "../../src/store/useAuthStore";
import { CompactTaskCard } from "../../src/components/chores/CompactTaskCard";
import { CustomRefreshControl } from "../../src/components/ui/CustomRefreshControl";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { uuid } from "expo-modules-core";
import { useQueryClient } from "@tanstack/react-query";
import { getChoreControllerGetKidChoresQueryKey } from "../../src/api/chores-management/chores-management";
import { KidProfileHeader } from "../../src/components/profile/KidProfileHeader";
import { ensureUploadedUrl } from "../../src/api/upload";
import { Colors } from "../../src/constants/Colors";
import { ProofReviewModal } from "../../src/components/chores/ProofReviewModal";
import { ProofSourceSheet } from "../../src/components/chores/ProofSourceSheet";
import type { ProofPhoto } from "../../src/components/chores/ProofCameraModal";
import { useFocusEffect } from "expo-router";
import { TaskDetailModal } from "../../src/components/chores/TaskDetailModal";
import { resolveChoreDetail } from "../../src/utils/chore-detail";
import { isSameDay, isBefore, startOfDay } from "date-fns";
import {
  ChoreFilterTabs,
  TabOption,
} from "../../src/components/chores/ChoreFilterTabs";
import {
  registerForPushNotificationsAsync,
  claimChoreNotice,
  syncDailyChoreAlarms,
} from "../../src/services/notificationService";
import { useSocket } from "../../src/hooks/useSocket";
import { Typography } from "../../src/constants/Typography";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";
import type { ChoreDto } from "../../src/api/chores-management/schemas";
import {
  useKidPet,
  useKidPetBlock,
} from "../../src/components/pet-streak/KidPetContext";
import { PetStreakEntry } from "../../src/components/pet-streak/PetStreakEntry";

export default function ChoresScreen() {
  const { t, language } = useTranslation();
  const { userId, name: authName, avatarUrl: authAvatarUrl } = useAuthStore();
  const today = useChoreToday();
  const dayParams = React.useMemo(() => choreWindow(today), [today]);
  const queryClient = useQueryClient();

  // Call Me API for live Kid Profile
  const { data: meProfile, refetch: refetchMe } = useAuthControllerGetMe();
  const {
    data: chores,
    isError: choreLoadError,
    isLoading,
    refetch: refetchChores,
  } = useChoreControllerGetKidChores(userId || "", dayParams, {
    query: { enabled: !!userId },
  });
  const { data: choreTemplates } = useChoreControllerGetTemplates({
    query: { enabled: !!userId, staleTime: 5 * 60 * 1000 },
  });
  const { mutateAsync: submitChore } = useChoreControllerSubmitChore();

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      const stale = (key: readonly unknown[]) => {
        const state = queryClient.getQueryState(key);
        return (
          state &&
          state.fetchStatus === "idle" &&
          Date.now() - state.dataUpdatedAt > 15000
        );
      };
      if (stale(getChoreControllerGetKidChoresQueryKey(userId, dayParams)))
        void refetchChores();
      void refetchMe({ cancelRefetch: false });
    }, [userId, queryClient, dayParams, refetchChores, refetchMe]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && userId)
        void refetchMe({ cancelRefetch: false });
    });
    return () => subscription.remove();
  }, [userId, refetchMe]);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedChore, setSelectedChore] = useState<any>(null);
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [isProofPromptVisible, setIsProofPromptVisible] = useState(false);
  const [isPickingProof, setIsPickingProof] = useState(false);
  const [ProofCamera, setProofCamera] = useState<
    | typeof import("../../src/components/chores/ProofCameraModal").ProofCameraModal
    | null
  >(null);
  const [isAiFallbackNoticeVisible, setIsAiFallbackNoticeVisible] =
    useState(false);
  const [parentNoticeMessage, setParentNoticeMessage] = useState(
    "Minh chứng được chuyển cho phụ huynh kiểm tra!",
  );
  const [proofStage, setProofStage] = useState("");
  const [retryAdvice, setRetryAdvice] = useState("");
  const [aiProblem, setAiProblem] = useState("");
  const submission = useRef<{ id: string; url?: string } | null>(null);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Modal chi tiết nhiệm vụ (TaskDetailModal)
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailChore, setDetailChore] = useState<any>(null);
  const refreshPet = useKidPet()?.refresh;
  useKidPetBlock(
    detailModalVisible ||
      isProofPromptVisible ||
      isPickingProof ||
      isReviewModalVisible ||
      !!ProofCamera ||
      !!retryAdvice ||
      isAiFallbackNoticeVisible ||
      showSuccess,
  );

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

    let timer: ReturnType<typeof setTimeout> | undefined;
    const refreshKidChores = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void queryClient.invalidateQueries({
          queryKey: getChoreControllerGetKidChoresQueryKey(userId || ""),
        });
      }, 100);
    };

    const handleChoreCreated = (data: any) => {
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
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
        refreshKidChores();
        if (!claimChoreNotice("CHORE_ASSIGNED", data.choreId)) return;

        const notifyMsg = translateCurrent("notifications.taskAssigned", {
          parent: data.parentName || translateCurrent("welcome.parent"),
          task: data.title
            ? assignedChoreTitle(getLanguage(), data)
            : translateCurrent("chores.title"),
        });

        setRealtimeNotify({
          visible: true,
          message: notifyMsg,
        });
      }
    };

    const handleChoreReviewed = async (data: any) => {
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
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

        refreshKidChores();

        // Đợi cập nhật số sao mới trên UI trước khi hiện thông báo
        if (data.status === "APPROVED") {
          await refetchMe();
        }

        if (data.status === "REJECTED") {
          if (!claimChoreNotice("CHORE_REJECTED", data.choreId)) return;
          const summary = translateCurrent("notifications.taskRejected", {
            task: assignedChoreTitle(getLanguage(), data),
          });
          const notifyMsg = data.feedback
            ? `${summary}\n${data.feedback}`
            : summary;
          setRealtimeNotify({
            visible: true,
            message: notifyMsg,
          });
        } else if (data.status === "APPROVED") {
          if (!claimChoreNotice("CHORE_APPROVED", data.choreId)) return;
          // Đã await refetchMe() ở trên để UI cộng sao liền
          const notifyMsg = translateCurrent("notifications.taskApproved", {
            task: assignedChoreTitle(getLanguage(), data),
            stars: data.starsAwarded || 0,
          });
          setRealtimeNotify({
            visible: true,
            message: notifyMsg,
          });
        }
      }
    };

    const handleChoreUpdate = (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore update]:", data);
      if (!data || !data.kidId || data.kidId === userId) {
        refreshKidChores();
        if (data?.status === "EXPIRED")
          void refetchMe({ cancelRefetch: false });
      }
    };

    const handleChoreAlarm = (data: any) => {
      console.log("🔔 [SOCKET RECEIVED chore_alarm]:", data);
      if (!data) return;
      if (!data.kidId || data.kidId === userId) {
        refreshKidChores();
        if (!claimChoreNotice("CHORE_REMINDER", data.choreId)) return;
        const notifyMsg = translateCurrent("notifications.taskReminder", {
          task: data.title || translateCurrent("chores.title"),
        });

        setRealtimeNotify({
          visible: true,
          message: notifyMsg,
        });
      }
    };

    const onReconnect = () => {
      refreshKidChores();
      void refetchMe({ cancelRefetch: false });
    };
    socket.on("connect", onReconnect);
    socket.on("chore_created", handleChoreCreated);
    socket.on("chore_reviewed", handleChoreReviewed);
    socket.on("chore_accepted", handleChoreUpdate);
    socket.on("chore_submitted", handleChoreUpdate);
    socket.on("chore_updated", handleChoreUpdate);
    socket.on("chore_deleted", handleChoreUpdate);
    socket.on("chore_alarm", handleChoreAlarm);

    return () => {
      clearTimeout(timer);
      socket.off("connect", onReconnect);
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
  const allowProofPhotoUpload = userObj?.allowProofPhotoUpload === true;
  const kidName = userObj?.name || userObj?.fullName || authName || "Bé";
  const kidPoints =
    userObj?.starBalance ?? userObj?.stars ?? userObj?.points ?? 0;
  const kidAvatar = userObj?.avatarUrl || authAvatarUrl || undefined;

  const proofSize = useRef({ width: 0, height: 0 });
  const proofFromLibrary = useRef(false);
  const proofPickerOpening = useRef(false);
  const closeProofCamera = () => {
    setProofCamera(null);
    if (proofUri) setTimeout(() => setIsReviewModalVisible(true), 350);
    else setSelectedChore(null);
  };

  const acceptProofPhoto = (
    { uri, width, height }: ProofPhoto,
    fromLibrary = false,
  ) => {
    proofSize.current = { width, height };
    proofFromLibrary.current = fromLibrary;
    submission.current = null;
    setAiProblem("");
    setProofUri(uri);
    setProofCamera(null);
    setIsReviewModalVisible(true);
  };

  const handleLaunchProof = async (source: "camera" | "library") => {
    if (
      proofPickerOpening.current ||
      ProofCamera ||
      isSubmittingProof ||
      !selectedChore
    )
      return;
    if (source === "library" && !allowProofPhotoUpload) return;
    proofPickerOpening.current = true;
    setIsProofPromptVisible(false);
    setIsPickingProof(true);
    try {
      // Close the React Native sheet before opening a native picker, including retakes.
      await new Promise((resolve) => setTimeout(resolve, 350));
      if (source === "library") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            t("chores.libraryPermission"),
            t("chores.librarySettings"),
          );
          closeProofCamera();
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: false,
          allowsEditing: true,
          quality: 0.5,
        });
        const photo = result.assets?.[0];
        if (!result.canceled && photo?.uri) acceptProofPhoto(photo, true);
        else closeProofCamera();
        return;
      }
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t("chores.cameraPermission"), t("chores.cameraSettings"));
        closeProofCamera();
        return;
      }
      if (Platform.OS === "android") {
        try {
          const { ProofCameraModal } =
            await import("../../src/components/chores/ProofCameraModal");
          setProofCamera(() => ProofCameraModal);
          return;
        } catch {
          // Bản dev cũ chưa có native module ExpoCamera, dùng camera hệ thống.
        }
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        cameraType: ImagePicker.CameraType.back,
        allowsEditing: true,
        quality: 0.5,
      });
      const photo = result.assets?.[0];
      if (!result.canceled && photo?.uri) acceptProofPhoto(photo);
      else closeProofCamera();
    } catch {
      closeProofCamera();
      Alert.alert(
        t(
          source === "library"
            ? "chores.openLibraryError"
            : "chores.openCameraError",
        ),
        t("chores.kidRetry"),
      );
    } finally {
      proofPickerOpening.current = false;
      setIsPickingProof(false);
    }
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
        refreshPet?.();
        setDetailModalVisible(false);
        setShowSuccess(true);
        queryClient.invalidateQueries({
          queryKey: getChoreControllerGetKidChoresQueryKey(userId || ""),
        });
        refetchMe();
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (error) {
        Alert.alert(t("common.error"), t("chores.completeError"));
      } finally {
        setIsSubmittingProof(false);
      }
    }
  };

  const handleConfirmProof = () => {
    setRetryAdvice("");
    if (allowProofPhotoUpload) {
      // This handler also closes the AI advice sheet before choosing a replacement.
      setTimeout(() => setIsProofPromptVisible(true), 350);
    } else {
      void handleLaunchProof("camera");
    }
  };

  const handleRetakeProof = () => {
    if (allowProofPhotoUpload) {
      setIsReviewModalVisible(false);
      setTimeout(() => setIsProofPromptVisible(true), 350);
    } else void handleLaunchProof("camera");
  };

  const handleCloseProofPrompt = () => {
    setIsProofPromptVisible(false);
    if (proofUri) setTimeout(() => setIsReviewModalVisible(true), 350);
    else setSelectedChore(null);
  };

  const proofInFlight = useRef(false);
  const handleSubmitProof = async (manual = false) => {
    if (!selectedChore || !proofUri || proofInFlight.current) return;
    proofInFlight.current = true;
    let stage = "prepare_image";
    const started = Date.now();
    if (__DEV__) console.info("[proof] submit:start", { manual });
    try {
      setIsSubmittingProof(true);
      const attempt = (submission.current ??= { id: uuid.v4() });
      if (!attempt.url) {
        let uploadUri = proofUri;
        const { width, height } = proofSize.current;
        if (proofFromLibrary.current || Math.max(width, height) > 1600) {
          setProofStage("Đang chuẩn bị ảnh…");
          const { ImageManipulator, SaveFormat } =
            await import("expo-image-manipulator");
          const image = ImageManipulator.manipulate(proofUri);
          try {
            if (Math.max(width, height) > 1600)
              image.resize(
                width >= height ? { width: 1600 } : { height: 1600 },
              );
            const resized = await image.renderAsync();
            try {
              uploadUri = (
                await resized.saveAsync({
                  compress: 0.85,
                  format: SaveFormat.JPEG,
                })
              ).uri;
            } finally {
              resized.release();
            }
          } finally {
            image.release();
          }
        }
        setProofStage("Đang tải ảnh lên…");
        stage = "upload_image";
        const started = Date.now();
        attempt.url =
          (await ensureUploadedUrl(uploadUri, "chores", {
            category: "chore_proof",
            targetUserId: userId || selectedChore.kidId,
            choreId: selectedChore.id,
          })) ?? undefined;
        if (!attempt.url) throw new Error("Upload incomplete");
        if (__DEV__) console.info("proof.upload_ms", Date.now() - started);
      }
      setProofStage(
        (selectedChore.aiAssessmentAvailable ?? selectedChore.aiReview) &&
          !manual
          ? t("chores.aiReviewing")
          : t("chores.sendingParent"),
      );
      stage = "submit_chore";
      if (__DEV__) console.info("[proof] submit_api:start", { manual });
      const submittedChore = await submitChore({
        id: selectedChore.id,
        data: {
          proofImageUrl: attempt.url,
          submissionId: attempt.id,
          requestParentReview: manual,
        },
      });
      refreshPet?.();
      if (__DEV__) {
        console.info("[proof] submit_api:ok", {
          status: submittedChore.status,
          aiRoute: submittedChore.aiRoute,
          aiAttemptCount: submittedChore.aiAttemptCount,
          elapsedMs: Date.now() - started,
        });
      }
      stage = "handle_result";
      const outcome = proofOutcome(submittedChore);
      if (outcome.kind === "retry") {
        setAiProblem(outcome.message);
        return;
      }
      const kidChoresKey = getChoreControllerGetKidChoresQueryKey(
        userId || "",
        dayParams,
      );
      queryClient.setQueryData<ChoreDto[]>(kidChoresKey, (current) =>
        current?.map((chore) =>
          chore.id === submittedChore.id
            ? { ...chore, ...submittedChore }
            : chore,
        ),
      );
      setIsReviewModalVisible(false);
      if (outcome.kind === "retake") {
        setProofUri(null);
        setSelectedChore(submittedChore);
        setTimeout(() => setRetryAdvice(outcome.message), 350);
        return;
      }
      setSelectedChore(null);
      setProofUri(null);
      if (outcome.kind === "parent") {
        setParentNoticeMessage(
          submittedChore.aiAttemptCount === 3 &&
            submittedChore.aiRoute === "VLM"
            ? t("chores.aiParentAfterLimit")
            : t("chores.proofSent"),
        );
        // Đóng modal xem ảnh trước khi mở thông báo kết quả.
        setTimeout(() => setIsAiFallbackNoticeVisible(true), 350);
      } else if (submittedChore.status === "APPROVED") {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
      if (submittedChore.status === "APPROVED")
        void refetchMe({ cancelRefetch: false });
    } catch (error) {
      if (__DEV__) {
        console.error("[proof] submit:failed", {
          stage,
          status: axios.isAxiosError(error)
            ? error.response?.status
            : undefined,
          code: axios.isAxiosError(error) ? error.code : undefined,
          errorName: error instanceof Error ? error.name : "UnknownError",
          elapsedMs: Date.now() - started,
        });
      }
      Alert.alert(t("common.error"), t("chores.submitError"));
    } finally {
      proofInFlight.current = false;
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
  const todayInstances = React.useMemo(
    () => instanceIds(chores || [], today),
    [chores, today],
  );
  const rawChores = React.useMemo(
    () =>
      allKidChores
        .filter((c: any) => {
          const targetDate = today;
          // Nếu đây là bản ghi Instance (thực tế từ DB)
          if (c.baseChoreId) {
            return isSameDay(new Date(c.dueDate), targetDate);
          }

          // Nếu đây là bản ghi Template lặp lại
          if (Array.isArray(c.repeatSchedule) && c.repeatSchedule.length > 0) {
            // Nếu đã có bản ghi Instance của Template này cho ngày hôm nay, ưu tiên hiển thị bản ghi Instance
            const hasInstanceToday = todayInstances.has(c.id);
            if (hasInstanceToday) return false;

            return checkIsDateMatch(c, targetDate);
          }

          return checkIsDateMatch(c, targetDate);
        })
        .map((c: any) => getEffectiveChore(c, today)),
    [chores, todayInstances, today],
  );
  useEffect(() => {
    if (chores) void syncDailyChoreAlarms(rawChores);
  }, [rawChores, chores, language]);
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
    const isOverdue = checkIsOverdue(task.dueDate, task.alarmTime);
    const isCompleted =
      task.status === "APPROVED" ||
      task.status === "COMPLETED" ||
      task.status === "SUBMITTED" ||
      task.status === "WAITING_APPROVAL";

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
        aiReview={!!task.aiReview}
        isCompleted={isCompleted}
        requireProof={!!task.requireProof}
        isVoiceOverEnabled={!!userObj?.isVoiceOver}
        selectable={true}
        onSelect={() => handleCompleteTask(task)}
        onPress={() => handleTaskPress(task)}
      />
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Profile + Title + Tabs wrapped with bottom border */}
      <View className="bg-[#F8FAFC] border-b border-[#E2E8F0] pb-1">
        <KidProfileHeader
          kidId={userObj?.id}
          name={kidName}
          points={kidPoints}
          imageUrl={kidAvatar}
          style={{ paddingBottom: 8 }}
        />

        {/* Main Header Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>{t("chores.today")}</Text>
          <PetStreakEntry />
        </View>
      </View>

      {/* Chore List */}
      <SectionList
        showsVerticalScrollIndicator={false}
        style={styles.scrollArea}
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
              <Text style={styles.emptyText}>{t("chores.kidEmpty")}</Text>
            </View>
          )
        }
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        visible={detailModalVisible}
        chore={resolveChoreDetail(detailChore, rawChores)}
        role="KID"
        onClose={() => {
          setDetailModalVisible(false);
          setDetailChore(null);
        }}
        onComplete={() =>
          handleCompleteTask(resolveChoreDetail(detailChore, rawChores))
        }
        isProcessing={isSubmittingProof}
      />

      {/* Proof confirmation */}
      <ConfirmBottomSheet
        visible={isProofPromptVisible && !allowProofPhotoUpload}
        title={t("chores.proofRequired")}
        message={t("chores.proofPrompt")}
        cancelLabel={t("chores.later")}
        confirmLabel={t("chores.captureNow")}
        onCancel={handleCloseProofPrompt}
        onConfirm={handleConfirmProof}
      />

      <ProofSourceSheet
        visible={isProofPromptVisible && allowProofPhotoUpload}
        onCamera={() => void handleLaunchProof("camera")}
        onLibrary={() => void handleLaunchProof("library")}
        onClose={handleCloseProofPrompt}
      />

      {/* Proof Review Modal */}
      <ProofReviewModal
        visible={
          isReviewModalVisible &&
          !ProofCamera &&
          !isProofPromptVisible &&
          !isPickingProof
        }
        taskTitle={
          selectedChore ? assignedChoreTitle(language, selectedChore) : ""
        }
        starsReward={selectedChore?.starsReward || selectedChore?.reward || 0}
        proofUri={proofUri}
        progressLabel={proofStage}
        isSubmitting={isSubmittingProof}
        isAiReview={
          !!selectedChore?.requireProof &&
          !!(selectedChore?.aiAssessmentAvailable ?? selectedChore?.aiReview) &&
          !!selectedChore?.aiChoreType
        }
        aiAttemptCount={selectedChore?.aiAttemptCount ?? 0}
        canChooseFromLibrary={allowProofPhotoUpload}
        onRetake={handleRetakeProof}
        problem={aiProblem}
        onParentReview={() => void handleSubmitProof(true)}
        onSubmit={() => void handleSubmitProof()}
        onClose={() => {
          setIsReviewModalVisible(false);
          setProofUri(null);
          setSelectedChore(null);
        }}
      />

      {ProofCamera && (
        <ProofCamera onCapture={acceptProofPhoto} onClose={closeProofCamera} />
      )}

      <ConfirmBottomSheet
        visible={!!retryAdvice}
        title={t("chores.retakingHint")}
        message={retryAdvice}
        readMessageAloud={!!userObj?.isVoiceOver}
        confirmLabel={t(
          allowProofPhotoUpload
            ? "chores.changeProofPhoto"
            : "chores.retakePhoto",
        )}
        cancelLabel={t("chores.later")}
        onConfirm={handleConfirmProof}
        onCancel={() => {
          setRetryAdvice("");
          setSelectedChore(null);
        }}
      />

      <ConfirmBottomSheet
        visible={isAiFallbackNoticeVisible}
        title={t("chores.parentReview")}
        message={parentNoticeMessage}
        confirmLabel={t("common.close")}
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
            {t("chores.completeCelebration")}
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
