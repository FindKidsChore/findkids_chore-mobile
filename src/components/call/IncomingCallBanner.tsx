import { useTranslation } from "../../i18n/useTranslation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Alert,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { callControllerGetToken } from "../../api/chat-call-webrtc/chat-call-webrtc";
import { useCallSignaling } from "../../hooks/use-call-signaling";
import {
  requestCallPermissions,
  type LiveKitTokenResponse,
} from "../../services/callService";
import { useCallStore } from "../../store/useCallStore";
import { INCOMING_RING_TIMEOUT_MS } from "../../constants/call";
import { dismissNativeCall } from "../../services/nativeIncomingCall";
import { getCallSession } from "../../services/callSessionService";

export const IncomingCallBanner = () => {
  const { t } = useTranslation();
  const [isAccepting, setIsAccepting] = useState(false);
  const acceptingRef = useRef(false);
  const answerRequested = useCallStore((state) => state.answerRequested);
  const status = useCallStore((state) => state.status);
  const session = useCallStore((state) => state.session);
  const setConnecting = useCallStore((state) => state.setConnecting);
  const setCredentials = useCallStore((state) => state.setCredentials);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);
  const socket = useCallSignaling();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-220);
  const incomingDeadlineRef = useRef<{
    callId: string;
    deadline: number;
  } | null>(null);
  const resetThisCallLater = useCallback((callId: string) => {
    setTimeout(() => {
      const state = useCallStore.getState();
      if (
        state.session?.callId === callId &&
        ["MISSED", "FAILED"].includes(state.status)
      )
        state.resetCallState();
    }, 1200);
  }, []);

  useEffect(() => {
    const isIncoming = status === "INCOMING_RINGING";
    translateY.value = isIncoming
      ? withSpring(insets.top + 8, { damping: 16, stiffness: 100 })
      : withTiming(-220);
    if (isIncoming)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [insets.top, status, translateY]);

  useEffect(() => {
    if (status !== "INCOMING_RINGING" || !session) {
      incomingDeadlineRef.current = null;
      return;
    }
    if (!socket) return;
    if (incomingDeadlineRef.current?.callId !== session.callId) {
      incomingDeadlineRef.current = {
        callId: session.callId,
        deadline: session.createdAt
          ? Date.parse(session.createdAt) + INCOMING_RING_TIMEOUT_MS
          : Date.now() + INCOMING_RING_TIMEOUT_MS,
      };
    }
    const timeout = setTimeout(
      () => {
        socket.emit("call_reject", { callId: session.callId });
        setTerminalStatus("MISSED", "Bạn đã bỏ lỡ cuộc gọi.");
        resetThisCallLater(session.callId);
      },
      Math.max(0, incomingDeadlineRef.current.deadline - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [resetThisCallLater, session, setTerminalStatus, socket, status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleAccept = useCallback(async () => {
    if (!session || !socket?.connected || acceptingRef.current) return;
    acceptingRef.current = true;
    setIsAccepting(true);
    try {
      const hasPermissions = await requestCallPermissions(session.callType);
      if (!hasPermissions) {
        Alert.alert(
          t("call.permission"),
          session.callType === "VIDEO"
            ? t("call.videoPermission")
            : t("call.audioPermission"),
        );
        return;
      }
      // Recheck after permission dialogs: the caller may already have hung up.
      const current = await getCallSession(session.callId);
      if (
        useCallStore.getState().session?.callId !== session.callId ||
        useCallStore.getState().status !== "INCOMING_RINGING"
      )
        return;
      if (
        current.status !== "RINGING" &&
        !(current.status === "CONNECTED" && current.callMode === "GROUP")
      ) {
        setTerminalStatus("MISSED");
        resetThisCallLater(session.callId);
        return;
      }
      const response = (await callControllerGetToken({
        roomName: session.roomName,
      })) as unknown as LiveKitTokenResponse;
      if (
        useCallStore.getState().session?.callId !== session.callId ||
        useCallStore.getState().status !== "INCOMING_RINGING"
      )
        return;
      setCredentials({ token: response.token, wsUrl: response.wsUrl });
      setConnecting();
      socket.emit("call_accept", { callId: session.callId });
      dismissNativeCall(session.callId);
      router.push({ pathname: "/call", params: { callId: session.callId } });
    } catch (error) {
      if (
        useCallStore.getState().session?.callId !== session.callId ||
        useCallStore.getState().status !== "INCOMING_RINGING"
      )
        return;
      console.warn("Không thể tham gia phòng gọi.");
      socket.emit("call_reject", { callId: session.callId });
      setTerminalStatus(
        "FAILED",
        "Không thể kết nối cuộc gọi. Vui lòng thử lại.",
      );
      resetThisCallLater(session.callId);
    } finally {
      acceptingRef.current = false;
      setIsAccepting(false);
    }
  }, [
    session,
    socket,
    t,
    setCredentials,
    setConnecting,
    router,
    setTerminalStatus,
    resetThisCallLater,
  ]);

  useEffect(() => {
    const acceptRequested = () => {
      const state = useCallStore.getState();
      if (
        AppState.currentState === "active" &&
        state.answerRequested &&
        state.status === "INCOMING_RINGING" &&
        socket?.connected
      ) {
        state.clearAnswerRequest();
        void handleAccept();
      }
    };
    acceptRequested();
    const subscription = AppState.addEventListener("change", acceptRequested);
    socket?.on("connect", acceptRequested);
    return () => {
      subscription.remove();
      socket?.off("connect", acceptRequested);
    };
  }, [answerRequested, handleAccept, socket]);

  const handleReject = () => {
    if (!session || !socket || isAccepting) return;
    socket.emit("call_reject", { callId: session.callId });
    dismissNativeCall(session.callId);
    resetCallState();
  };

  if (status !== "INCOMING_RINGING" || !session) return null;

  return (
    <Animated.View
      style={animatedStyle}
      className="absolute top-0 z-50 w-full px-4"
    >
      <View className="flex-row items-center rounded-[28px] border border-white/10 bg-slate-900/95 p-4 shadow-xl shadow-black/60">
        {session.callerAvatarUrl ? (
          <Image
            source={{ uri: session.callerAvatarUrl }}
            accessibilityLabel={`Ảnh đại diện của ${session.callerName}`}
            className="mr-3 h-14 w-14 rounded-full"
          />
        ) : (
          <View className="mr-3 h-14 w-14 items-center justify-center rounded-full bg-lime-300/15">
            <Ionicons
              name={session.callType === "VIDEO" ? "videocam" : "call"}
              size={25}
              color="#D9F99D"
            />
          </View>
        )}
        <View className="mr-2 flex-1">
          <Text className="text-lg font-bold text-slate-50" numberOfLines={1}>
            {session.callerName}
          </Text>
          <Text className="text-sm text-slate-300">
            {t(
              session.callType === "VIDEO"
                ? "call.incomingVideo"
                : "call.incomingVoice",
            )}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t("call.decline")}
          accessibilityState={{ disabled: isAccepting }}
          disabled={isAccepting}
          onPress={handleReject}
          className="mr-2 h-12 w-12 items-center justify-center rounded-full bg-rose-500"
        >
          <Ionicons name="close" size={26} color="#FFF1F2" />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            isAccepting ? t("call.answering") : t("call.answer")
          }
          accessibilityState={{ disabled: isAccepting }}
          disabled={isAccepting}
          onPress={handleAccept}
          className="h-12 w-12 items-center justify-center rounded-full bg-lime-400"
        >
          {isAccepting ? (
            <ActivityIndicator color="#1E293B" />
          ) : (
            <Ionicons name="call" size={24} color="#1E293B" />
          )}
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};
