import { useEffect } from "react";
import { Alert, AppState } from "react-native";
import * as Notifications from "expo-notifications";

import {
  getCallSession,
  toIncomingCallSession,
} from "../services/callSessionService";
import {
  registerDevicePushToken,
  registerForPushNotificationsAsync,
} from "../services/notificationService";
import {
  nativeIncomingCall,
  dismissNativeCall,
  showNativeIncomingCall,
} from "../services/nativeIncomingCall";
import { createIncomingActionHandler } from "../services/incomingCallActions";
import { useTranslation } from "../i18n/useTranslation";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { useSocket } from "./useSocket";
import { callControllerRejectCall } from "../api/call-actions/call-actions";

export const useCallNotifications = () => {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.userId);
  const { t } = useTranslation();
  const { socket, isConnected } = useSocket();

  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        // Initial empty auth must not erase a cold-start action. Actual logout does.
        if (previous.token && !state.token) {
          void nativeIncomingCall?.configure(null, {}).catch(() => {});
          useCallStore.getState().resetCallState();
        }
      }),
    [],
  );

  useEffect(() => {
    if (!token || !userId) return;
    let disposed = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const reportedFailures = new Set<string>();
    const stillAuthenticated = () =>
      !disposed && useAuthStore.getState().token === token;
    const initialize = async () => {
      await nativeIncomingCall?.configure(userId, {
        channel: t("notifications.incomingCall"),
        relative: t("call.relative"),
        audio: t("call.incomingVoice"),
        video: t("call.incomingVideo"),
        answer: t("call.answer"),
        decline: t("call.decline"),
      });
      if (!stillAuthenticated()) return;
      const granted = await registerForPushNotificationsAsync();
      if (!stillAuthenticated() || !granted || !nativeIncomingCall) return;
      if (await nativeIncomingCall.shouldPromptForFullScreen()) {
        Alert.alert(
          t("call.lockScreenPermission"),
          t("call.lockScreenPermissionBody"),
          [
            { text: t("call.later"), style: "cancel" },
            {
              text: t("call.openSettings"),
              onPress: () =>
                void nativeIncomingCall?.openSettings().catch(() => {}),
            },
          ],
        );
      }
    };
    void initialize().catch(() =>
      console.warn("Không thể khởi tạo thông báo cuộc gọi."),
    );

    const restore = async (callId: string, fromNative = false) => {
      if (useCallStore.getState().status !== "IDLE") return;
      try {
        const session = await getCallSession(callId);
        if (
          fromNative &&
          (await nativeIncomingCall?.getActiveCall())?.callId !== callId
        )
          return;
        if (!stillAuthenticated() || useCallStore.getState().status !== "IDLE")
          return;
        if (
          session.status === "RINGING" &&
          session.createdAt &&
          Date.parse(session.createdAt) + 60_000 <= Date.now()
        ) {
          dismissNativeCall(callId);
          return;
        }
        if (
          session.status === "RINGING" ||
          (session.status === "CONNECTED" && session.callMode === "GROUP")
        ) {
          useCallStore
            .getState()
            .setIncomingCall(toIncomingCallSession(session));
        } else dismissNativeCall(callId);
      } catch {
        // A stale/unauthorized call never becomes a local incoming session.
      }
    };
    const handleAction = createIncomingActionHandler({
      auth: () => useAuthStore.getState(),
      connected: () => Boolean(socket?.connected) && !disposed,
      fetch: getCallSession,
      current: () => ({
        callId: useCallStore.getState().session?.callId,
        status: useCallStore.getState().status,
      }),
      answer: (session) => {
        const state = useCallStore.getState();
        if (state.status === "IDLE")
          state.setIncomingCall(toIncomingCallSession(session));
        useCallStore.getState().requestAnswer();
      },
      reject: (callId) => callControllerRejectCall(callId),
      complete: async (callId) => {
        await nativeIncomingCall?.completeAction(callId);
      },
      discard: (callId) => {
        const state = useCallStore.getState();
        if (
          state.session?.callId === callId &&
          state.status === "INCOMING_RINGING"
        )
          state.resetCallState();
      },
      isPending: async (callId) =>
        (await nativeIncomingCall?.getPendingAction())?.callId === callId,
    });
    const drainNativeAction = async () => {
      if (!nativeIncomingCall || !stillAuthenticated()) return;
      // A locked app may have exhausted automatic reconnection attempts. FCM
      // wakes this path, so explicitly reconnect before draining its action.
      if (socket && !socket.connected) socket.connect();
      const action = await nativeIncomingCall.getPendingAction();
      if (!stillAuthenticated()) return;
      if (action) {
        try {
          await handleAction(action);
        } catch (error) {
          const status = (error as { response?: { status?: number } })?.response
            ?.status;
          if (disposed) return;
          if (!reportedFailures.has(action.callId)) {
            reportedFailures.add(action.callId);
            console.warn("Không thể gửi thao tác cuộc gọi.", {
              action: action.action,
              status: status ?? 0,
            });
          }
          if (status === 403 || status === 410) {
            await nativeIncomingCall.completeAction(action.callId);
          } else if (Number(action.expiresAtMs) > Date.now()) {
            // Retry transient HTTP failures without waiting for socket events.
            clearTimeout(retryTimer);
            retryTimer = setTimeout(() => {
              void drainNativeAction().catch(() => {});
            }, 1500);
          }
        }
      } else {
        const active = await nativeIncomingCall.getActiveCall();
        if (active && stillAuthenticated()) await restore(active.callId, true);
      }
    };
    void drainNativeAction().catch(() => {});
    const nativeSubscription = nativeIncomingCall?.addListener(
      "onCallEvent",
      (event) => {
        if (!stillAuthenticated()) return;
        if (event.event === "ended") {
          if (useCallStore.getState().session?.callId === event.callId) {
            useCallStore.getState().setTerminalStatus("ENDED");
            setTimeout(() => {
              if (
                useCallStore.getState().session?.callId === event.callId &&
                useCallStore.getState().status === "ENDED"
              )
                useCallStore.getState().resetCallState();
            }, 1200);
          }
        } else void drainNativeAction().catch(() => {});
      },
    );
    const appSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void drainNativeAction().catch(() => {});
      else {
        const call = useCallStore.getState();
        if (call.status === "INCOMING_RINGING" && call.session)
          showNativeIncomingCall(call.session);
      }
    });
    const callSubscription = useCallStore.subscribe((state, previous) => {
      if (
        state.status === "INCOMING_RINGING" &&
        state.session &&
        state.session.callId !== previous.session?.callId
      ) {
        showNativeIncomingCall(state.session);
      }
      if (
        previous.status === "INCOMING_RINGING" &&
        previous.session &&
        state.status !== "INCOMING_RINGING"
      ) {
        dismissNativeCall(previous.session.callId);
      }
    });
    const restoreResponse = (
      response: Notifications.NotificationResponse | null,
    ) => {
      const data = response?.notification.request.content.data;
      if (
        data?.type === "INCOMING_CALL" &&
        typeof data.callId === "string" &&
        (!data.recipientId || data.recipientId === userId)
      )
        void restore(data.callId);
    };
    void Notifications.getLastNotificationResponseAsync()
      .then(restoreResponse)
      .catch(() => {});
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(restoreResponse);
    const tokenSubscription = Notifications.addPushTokenListener(
      (deviceToken) => {
        void registerDevicePushToken(deviceToken.data).catch(() =>
          console.warn("Không thể cập nhật push token."),
        );
      },
    );
    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      nativeSubscription?.remove();
      callSubscription();
      appSubscription.remove();
      responseSubscription.remove();
      tokenSubscription.remove();
    };
  }, [token, userId, socket, isConnected, t]);
};
