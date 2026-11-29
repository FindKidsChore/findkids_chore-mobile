import { useCallback } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import type { Socket } from "socket.io-client";

import { callControllerGetToken } from "../api/chat-call-webrtc/chat-call-webrtc";
import {
  createCallId,
  requestCallPermissions,
  type LiveKitTokenResponse,
} from "../services/callService";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore, type CallType } from "../store/useCallStore";

interface StartCallOptions {
  threadId: string;
  displayName: string;
  displayAvatarUrl?: string;
  callType: CallType;
}

export function useStartCall(socket: Socket | null) {
  const router = useRouter();
  const userId = useAuthStore((state) => state.userId);
  const name = useAuthStore((state) => state.parentAlias ?? state.name);

  return useCallback(
    async ({
      threadId,
      displayName,
      displayAvatarUrl,
      callType,
    }: StartCallOptions) => {
      if (!threadId || useCallStore.getState().status !== "IDLE") return;

      const callId = createCallId(userId || "anonymous");
      const session = {
        callId,
        threadId,
        roomName: threadId,
        callerId: userId || "",
        callerName: name || "Người thân",
        displayName,
        displayAvatarUrl,
        callType,
        callMode: threadId.startsWith("FAMILY_")
          ? ("GROUP" as const)
          : ("DIRECT" as const),
      };
      useCallStore.getState().setPreparingCall(session);

      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (!socket?.connected || !userId) {
          Alert.alert(
            "Chưa thể gọi",
            "Kết nối thời gian thực đang gián đoạn. Vui lòng thử lại sau.",
          );
          useCallStore.getState().resetCallState();
          return;
        }

        const hasPermissions = await requestCallPermissions(callType);
        if (useCallStore.getState().session?.callId !== callId) return;
        if (!hasPermissions) {
          Alert.alert(
            "Cần quyền thiết bị",
            callType === "VIDEO"
              ? "Hãy cho phép sử dụng micrô và camera để bắt đầu cuộc gọi."
              : "Hãy cho phép sử dụng micrô để bắt đầu cuộc gọi.",
          );
          useCallStore.getState().resetCallState();
          return;
        }

        // Lấy LiveKit token trước khi phát chuông, tránh tạo cuộc gọi khi API lỗi.
        const response = (await callControllerGetToken({
          roomName: threadId,
        })) as unknown as LiveKitTokenResponse;
        if (useCallStore.getState().session?.callId !== callId) return;
        if (!socket.connected)
          throw new Error("Socket disconnected before call initiation");

        useCallStore.getState().setOutgoingCall(session);
        useCallStore
          .getState()
          .setCredentials({ token: response.token, wsUrl: response.wsUrl });
        socket.emit("call_initiate", session);
        router.push({ pathname: "/call", params: { callId } });
      } catch {
        if (useCallStore.getState().session?.callId !== callId) return;
        useCallStore
          .getState()
          .setTerminalStatus(
            "FAILED",
            "Không thể bắt đầu cuộc gọi. Vui lòng thử lại.",
          );
        Alert.alert(
          "Không thể gọi",
          "Kết nối cuộc gọi thất bại. Vui lòng thử lại.",
        );
        setTimeout(() => {
          if (useCallStore.getState().session?.callId === callId) {
            useCallStore.getState().resetCallState();
          }
        }, 1_200);
      }
    },
    [name, router, socket, userId],
  );
}
