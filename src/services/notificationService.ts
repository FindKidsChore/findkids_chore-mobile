import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
  Yêu cầu quyền thông báo từ hệ điều hành (iOS / Android)
 */
export async function registerForPushNotificationsAsync() {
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
        sound: "default",
      });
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
        sound: "default",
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
