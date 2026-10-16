import React, { useEffect } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { callControllerGetToken } from "../../api/chat-call-webrtc/chat-call-webrtc";
import { useSocket } from "../../hooks/useSocket";
import {
  requestCallPermissions,
  type LiveKitTokenResponse,
} from "../../services/callService";
import { useCallStore, type CallSession } from "../../store/useCallStore";

const INCOMING_TIMEOUT_MS = 30_000;

export const IncomingCallBanner = () => {
  const status = useCallStore((state) => state.status);
  const session = useCallStore((state) => state.session);
  const setIncomingCall = useCallStore((state) => state.setIncomingCall);
  const setConnecting = useCallStore((state) => state.setConnecting);
  const setCredentials = useCallStore((state) => state.setCredentials);
  const setConnected = useCallStore((state) => state.setConnected);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);
  const router = useRouter();
  const { socket } = useSocket();
  const translateY = useSharedValue(-180);

  useEffect(() => {
    if (!socket) return;

    const matchesCurrentCall = (callId?: string) =>
      Boolean(callId && callId === useCallStore.getState().session?.callId);
    const onCallIncoming = (incomingSession: CallSession) => {
      if (useCallStore.getState().status !== "IDLE") return;
      setIncomingCall(incomingSession);
    };
    const onCallAccepted = (payload: { callId: string }) => {
      if (!matchesCurrentCall(payload.callId)) return;
      const currentStatus = useCallStore.getState().status;
      if (
        currentStatus === "OUTGOING_RINGING" ||
        currentStatus === "CONNECTING"
      ) {
        setConnected();
      } else {
        // Một thiết bị khác của cùng tài khoản đã nhận cuộc gọi.
        resetCallState();
      }
    };
    const onCallRejected = (payload: { callId: string; isFinal: boolean }) => {
      if (matchesCurrentCall(payload.callId) && payload.isFinal) {
        setTerminalStatus("REJECTED", "Người thân đã từ chối cuộc gọi.");
      }
    };
    const onCallBusy = (payload: { callId: string }) => {
      if (matchesCurrentCall(payload.callId)) {
        setTerminalStatus("BUSY", "Người thân đang trong một cuộc gọi khác.");
      }
    };
    const onCallEnded = (payload: { callId: string }) => {
      if (!matchesCurrentCall(payload.callId)) return;
      const wasOnlyRinging =
        useCallStore.getState().status === "INCOMING_RINGING";
      setTerminalStatus("ENDED");
      if (wasOnlyRinging) setTimeout(resetCallState, 1_200);
    };
    const onCallCancelled = (payload: { callId: string }) => {
      if (!matchesCurrentCall(payload.callId)) return;
      const wasOnlyRinging =
        useCallStore.getState().status === "INCOMING_RINGING";
      setTerminalStatus("MISSED", "Cuộc gọi đã bị hủy.");
      if (wasOnlyRinging) setTimeout(resetCallState, 1_200);
    };
    const onCallError = (payload: { callId: string; message?: string }) => {
      if (matchesCurrentCall(payload.callId)) {
        setTerminalStatus(
          "FAILED",
          payload.message || "Không thể bắt đầu cuộc gọi.",
        );
      }
    };

    socket.on("call_incoming", onCallIncoming);
    socket.on("call_accepted", onCallAccepted);
    socket.on("call_rejected", onCallRejected);
    socket.on("call_busy", onCallBusy);
    socket.on("call_ended", onCallEnded);
    socket.on("call_cancelled", onCallCancelled);
    socket.on("call_error", onCallError);
    return () => {
      socket.off("call_incoming", onCallIncoming);
      socket.off("call_accepted", onCallAccepted);
      socket.off("call_rejected", onCallRejected);
      socket.off("call_busy", onCallBusy);
      socket.off("call_ended", onCallEnded);
      socket.off("call_cancelled", onCallCancelled);
      socket.off("call_error", onCallError);
    };
  }, [
    resetCallState,
    socket,
    setConnected,
    setIncomingCall,
    setTerminalStatus,
  ]);

  useEffect(() => {
    const isIncoming = status === "INCOMING_RINGING";
    translateY.value = isIncoming
      ? withSpring(50, { damping: 15, stiffness: 90 })
      : withTiming(-180);
    if (isIncoming) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [status, translateY]);

  useEffect(() => {
    if (status !== "INCOMING_RINGING" || !session || !socket) return;
    const timeout = setTimeout(() => {
      socket.emit("call_reject", { callId: session.callId });
      setTerminalStatus("MISSED", "Bạn đã bỏ lỡ cuộc gọi.");
      setTimeout(resetCallState, 1_200);
    }, INCOMING_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [resetCallState, session, setTerminalStatus, socket, status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleAccept = async () => {
    if (!session || !socket) return;
    try {
      const hasPermissions = await requestCallPermissions(session.callType);
      if (!hasPermissions) {
        Alert.alert(
          "Cần quyền thiết bị",
          "Hãy cho phép sử dụng micrô và camera để nhận cuộc gọi.",
        );
        return;
      }
      setConnecting();
      const response = (await callControllerGetToken({
        roomName: session.roomName,
      })) as unknown as LiveKitTokenResponse;
      setCredentials({ token: response.token, wsUrl: response.wsUrl });
      socket.emit("call_accept", { callId: session.callId });
      router.push({
        pathname: "/call",
        params: { callId: session.callId },
      });
    } catch (error) {
      console.error("Lỗi khi tham gia phòng gọi:", error);
      socket.emit("call_reject", { callId: session.callId });
      setTerminalStatus(
        "FAILED",
        "Không thể kết nối cuộc gọi. Vui lòng thử lại.",
      );
      setTimeout(resetCallState, 1_200);
    }
  };

  const handleReject = () => {
    if (session && socket)
      socket.emit("call_reject", { callId: session.callId });
    resetCallState();
  };

  if (status !== "INCOMING_RINGING" || !session) return null;

  return (
    <Animated.View
      style={animatedStyle}
      className="absolute top-0 z-50 w-full px-4"
    >
      <View className="flex-row items-center justify-between rounded-3xl border border-slate-700 bg-slate-900 p-5 shadow-lg shadow-black/50">
        <View className="mr-3 flex-1 flex-row items-center">
          <View className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-slate-700">
            <Ionicons
              name={session.callType === "VIDEO" ? "videocam" : "call"}
              size={24}
              color="#A3E635"
            />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-white" numberOfLines={1}>
              {session.callerName}
            </Text>
            <Text className="text-sm text-slate-300">
              Cuộc gọi {session.callType === "VIDEO" ? "video" : "thoại"} đến
            </Text>
          </View>
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity
            accessibilityLabel="Từ chối cuộc gọi"
            onPress={handleReject}
            className="h-12 w-12 items-center justify-center rounded-full bg-rose-500"
          >
            <Ionicons name="close" size={26} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel="Nhận cuộc gọi"
            onPress={handleAccept}
            className="h-12 w-12 items-center justify-center rounded-full bg-lime-500"
          >
            <Ionicons name="call" size={24} color="#1E293B" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};
