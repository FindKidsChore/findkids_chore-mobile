import { alarmChanges } from "../utils/chore-alarms";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { customInstance } from "../api/axios";
import { useAuthStore } from "../store/useAuthStore";
import { translateCurrent } from "../i18n/useTranslation";

const choreNoticeTypes = new Set([
  "CHORE_ASSIGNED",
  "CHORE_APPROVED",
  "CHORE_REJECTED",
  "CHORE_REMINDER",
  "CHORE_OVERDUE_REMINDER",
  "CHORE_EXPIRED",
  "CHORE_PENALTY_PAUSED",
  "CHORE_DEADLINE_UPDATED",
]);
const recentChoreNotices = new Map<string, number>();

export function claimChoreNotice(
  type: unknown,
  choreId: unknown,
  eventId?: unknown,
) {
  if (
    typeof type !== "string" ||
    !choreNoticeTypes.has(type) ||
    typeof choreId !== "string"
  )
    return true;
  const now = Date.now();
  for (const [key, until] of recentChoreNotices) {
    if (until <= now) recentChoreNotices.delete(key);
  }
  const key = `${useAuthStore.getState().userId}:${type}:${choreId}:${typeof eventId === "string" ? eventId : ""}`;
  if (recentChoreNotices.has(key)) return false;
  recentChoreNotices.set(key, now + 10000);
  return true;
}

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const registerDevicePushToken = async (token: string) => {
  if (!useAuthStore.getState().token || !token.trim()) return false;
  await customInstance<{ registered: boolean }>({
    url: "/notifications/device-token",
    method: "POST",
    data: { token },
  });
  return true;
};

try {
  Notifications.setNotificationHandler({
    handleNotification: async ({
      request: {
        content: { data },
      },
    }) => {
      const userId = useAuthStore.getState().userId;
      const show =
        (!data?.recipientId || data.recipientId === userId) &&
        claimChoreNotice(
          data?.type,
          data?.choreId ?? data?.taskId,
          data?.eventId,
        );
      return {
        shouldShowAlert: show,
        shouldPlaySound: show,
        shouldSetBadge: show,
        shouldShowBanner: show,
        shouldShowList: show,
      };
    },
  });
} catch (e) {
  console.log("Notification handler not supported in this environment", e);
}

/**
  Yêu cầu quyền thông báo từ hệ điều hành (iOS / Android)
 */
export async function registerForPushNotificationsAsync() {
  if (isExpoGo && Platform.OS === "android") {
    console.warn(
      "Push notifications are not supported in Expo Go Android (SDK 53). Skipping registration.",
    );
    return false;
  }

  try {
    // Android 13 requires a channel before requesting notification permission.
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: translateCurrent("notifications.newTaskChannel"),
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#8CC63F",
      });
    }
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.warn("Quyền gửi thông báo hệ thống bị từ chối.");
      return false;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("incoming-calls", {
        name: translateCurrent("notifications.incomingCall"),
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: "#A3E635",
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    if (useAuthStore.getState().token) {
      const deviceToken = await Notifications.getDevicePushTokenAsync();
      await registerDevicePushToken(deviceToken.data);
    }

    return true;
  } catch {
    console.warn(
      "Không thể khởi tạo quyền hoặc đăng ký thiết bị nhận thông báo.",
    );
    return false;
  }
}

/**
  Phát thông báo hệ thống màn hình khoá / thanh thông báo
 */
export async function sendLocalSystemNotification(
  title: string,
  body: string,
  data?: any,
) {
  console.log("🔔 [sendLocalSystemNotification] Called with:", title, body);
  try {
    const notifId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null, // Phát ngay lập tức
    });
    console.log(
      "✅ [sendLocalSystemNotification] Successfully scheduled notification ID:",
      notifId,
    );
  } catch (error) {
    console.error("❌ Lỗi khi phát thông báo hệ thống:", error);
  }
}

/**
  Lập lịch thông báo báo thức nội bộ cho một việc nhà có đặt thời gian (HH:mm)
 */
async function reconcileAlarms(tasks: any[]) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const { cancel, desired } = alarmChanges(tasks, scheduled, new Date());
  for (const id of cancel)
    await Notifications.cancelScheduledNotificationAsync(id);
  for (const alarm of desired.values()) {
    if (+alarm.at <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: alarm.id,
      content: {
        title: alarm.title,
        body: alarm.body,
        sound: true,
        data: { taskId: alarm.taskId, type: alarm.type, at: +alarm.at },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: alarm.at,
      },
    });
  }
}

let pending: any[] | undefined;
let running = false;
export async function syncDailyChoreAlarms(tasks: any[]) {
  pending = tasks;
  if (running) return;
  running = true;
  try {
    while (pending) {
      const next = pending;
      pending = undefined;
      try {
        await reconcileAlarms(next);
      } catch {
        console.warn("Không thể đồng bộ báo thức nhiệm vụ");
      }
    }
  } finally {
    running = false;
  }
}
