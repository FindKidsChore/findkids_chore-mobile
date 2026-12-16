import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";

export function useMessageNotificationNavigation() {
  const router = useRouter();
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  const lastHandled = useRef<string | null>(null);

  useEffect(() => {
    if (!userId || !role) return;
    let active = true;
    function navigate(response: Notifications.NotificationResponse | null) {
      if (!active || useAuthStore.getState().userId !== userId || !response)
        return;
      const {
        identifier,
        content: { data },
      } = response.notification.request;
      if (
        identifier === lastHandled.current ||
        (data?.recipientId && data.recipientId !== userId)
      )
        return;
      if (data?.type === "BADGE_UNLOCKED" && role === "KID") {
        lastHandled.current = identifier;
        router.navigate("/kid-achievements");
        return;
      }
      if (
        data?.type === "CHAT_MESSAGE" &&
        typeof data.threadId === "string" &&
        data.recipientId === userId
      ) {
        lastHandled.current = identifier;
        router.push({ pathname: "/chat/[id]", params: { id: data.threadId } });
        return;
      }
      if (
        typeof data?.type === "string" &&
        data.type.startsWith("CHORE_") &&
        (typeof data.choreId === "string" || typeof data.taskId === "string")
      ) {
        lastHandled.current = identifier;
        router.navigate(
          role === "KID" ? "/(kid)/chores" : "/(parent)/approval",
        );
      }
    }
    const subscription =
      Notifications.addNotificationResponseReceivedListener(navigate);
    void Notifications.getLastNotificationResponseAsync()
      .then(navigate)
      .catch(() => {});
    return () => {
      active = false;
      subscription.remove();
    };
  }, [router, userId, role]);
}
