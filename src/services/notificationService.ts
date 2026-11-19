import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { customInstance } from "../api/axios";
import { useAuthStore } from "../store/useAuthStore";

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
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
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
      await Notifications.setNotificationChannelAsync("default", {
        name: "Nhiệm vụ mới",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#8CC63F",
        sound: undefined,
      });
      await Notifications.setNotificationChannelAsync("incoming-calls", {
        name: "Cuộc gọi đến",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: "#A3E635",
        sound: "default",
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    if (useAuthStore.getState().token) {
      const deviceToken = await Notifications.getDevicePushTokenAsync();
      await registerDevicePushToken(deviceToken.data);
    }

    return true;
  } catch (error) {
    console.error("Lỗi khởi tạo quyền thông báo:", error);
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
export async function scheduleChoreAlarmNotification(task: any) {
  try {
    if (!task || task.status !== "PENDING" || !task.alarmTime) {
      return null;
    }

    const [hourStr, minuteStr] = String(task.alarmTime).split(":");
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    if (isNaN(hour) || isNaN(minute)) {
      return null;
    }

    const now = new Date();
    const targetDate = new Date();
    targetDate.setHours(hour, minute, 0, 0);

    // Nếu giờ báo thức của hôm nay đã trôi qua thì bỏ qua
    if (targetDate <= now) {
      return null;
    }

    const points = task.reward || task.starsReward || 0;
    const reminderMinutes = task.reminderOffset || 10;
    let warningNotifId = null;

    const warningDate = new Date(targetDate);
    warningDate.setMinutes(warningDate.getMinutes() - reminderMinutes);

    if (warningDate > now) {
      warningNotifId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "⏳ Sắp đến giờ làm việc!",
          body: `Chỉ còn ${reminderMinutes} phút nữa là đến giờ làm nhiệm vụ "${task.title}" rồi bé ơi! Chuẩn bị nhé!`,
          data: { taskId: task.id, type: "CHORE_WARNING" },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: warningDate,
        },
      });
      console.log(
        `✅ [scheduleChoreAlarmNotification] Scheduled ${reminderMinutes}m warning for "${task.title}" (ID: ${warningNotifId})`,
      );
    }
    const notifId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "⏰ Đến giờ làm việc rồi bé ơi!",
        body: `Nhiệm vụ "${task.title}" đang chờ bé hoàn thành để nhận +${points} ⭐ đấy! Mở app ngay nào!`,
        data: { taskId: task.id, type: "CHORE_REMINDER" },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate,
      },
    });

    console.log(
      `✅ [scheduleChoreAlarmNotification] Scheduled reminder for "${task.title}" at ${task.alarmTime} (ID: ${notifId})`,
    );
    return notifId;
  } catch (error) {
    console.error("❌ Lỗi lập lịch báo thức việc nhà:", error);
    return null;
  }
}

/**
  Đồng bộ và đặt lại toàn bộ lịch nhắc nhở trong ngày cho danh sách việc nhà của bé
 */
export async function syncDailyChoreAlarms(tasks: any[]) {
  try {
    // Hủy các lịch nhắc nhở cũ trước khi đặt lại danh sách mới
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log("🔄 [syncDailyChoreAlarms] Cancelled old scheduled alarms.");

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return;
    }

    let scheduledCount = 0;
    for (const task of tasks) {
      const notifId = await scheduleChoreAlarmNotification(task);
      if (notifId) {
        scheduledCount++;
      }
    }

    console.log(
      `✅ [syncDailyChoreAlarms] Synchronized ${scheduledCount} chore alarm(s) for today.`,
    );
  } catch (error) {
    console.error("❌ Lỗi đồng bộ lịch báo thức việc nhà:", error);
  }
}
