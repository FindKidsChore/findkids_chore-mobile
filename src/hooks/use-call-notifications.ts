import { useEffect } from "react";
import * as Notifications from "expo-notifications";

import {
  getCallSession,
  toIncomingCallSession,
} from "../services/callSessionService";
import { registerForPushNotificationsAsync } from "../services/notificationService";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";

export const useCallNotifications = () => {
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) return;
    void registerForPushNotificationsAsync();

    const restoreIncomingCall = async (
      response: Notifications.NotificationResponse | null,
    ) => {
      const data = response?.notification.request.content.data;
      if (data?.type !== "INCOMING_CALL" || typeof data.callId !== "string")
        return;
      if (useCallStore.getState().status !== "IDLE") return;
      try {
        const session = await getCallSession(data.callId);
        if (session.status === "RINGING") {
          useCallStore
            .getState()
            .setIncomingCall(toIncomingCallSession(session));
        }
      } catch (error) {
        console.warn("Cuộc gọi từ thông báo đã kết thúc:", error);
      }
    };

    void Notifications.getLastNotificationResponseAsync().then(
      restoreIncomingCall,
    );
    const subscription =
      Notifications.addNotificationResponseReceivedListener(
        restoreIncomingCall,
      );
    return () => subscription.remove();
  }, [token]);
};
