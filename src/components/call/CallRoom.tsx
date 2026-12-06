import { useTranslation } from "../../i18n/useTranslation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  VideoTrack,
  useLocalParticipant,
  useConnectionState,
  useRoomContext,
  useTracks,
  AudioSession,
} from "@livekit/react-native";
import { Track } from "livekit-client";

import { CallControls } from "./CallControls";
import { CallStage } from "./CallStage";
import { GroupCallGrid } from "./GroupCallGrid";
import { useCallTimer } from "../../hooks/use-call-timer";
import { useMediaDeviceAction } from "../../hooks/use-media-device-action";
import { useSocket } from "../../hooks/useSocket";
import { useOutgoingRingback } from "../../hooks/use-outgoing-ringback";
import { useCallStore } from "../../store/useCallStore";
import { OUTGOING_RING_TIMEOUT_MS } from "../../constants/call";

const TERMINAL_STATUSES = ["REJECTED", "BUSY", "MISSED", "FAILED", "ENDED"];
const FLOATING_BUBBLE_HEIGHT = 68;

interface CallRoomProps {
  callId: string;
  minimized: boolean;
  onMinimize: () => void;
  onExpand: () => void;
  onEnded: () => void;
}

export const CallRoom = ({
  callId,
  minimized,
  onMinimize,
  onExpand,
  onEnded,
}: CallRoomProps) => {
  const { t } = useTranslation();
  const room = useRoomContext();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const bubbleWidth = Math.min(278, width - 24);
  const bubbleX = useSharedValue(Math.max(12, width - bubbleWidth - 14));
  const bubbleY = useSharedValue(insets.top + 12);
  const dragStartX = useSharedValue(0);
  const dragStartY = useSharedValue(0);
  const { socket } = useSocket();
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [speakerEnabled, setSpeakerEnabled] = useState(false);
  const { isPending: isDeviceActionPending, run: runDeviceAction } =
    useMediaDeviceAction();
  const latestStatusRef = useRef(useCallStore.getState().status);
  const socketRef = useRef(socket);
  const didSignalEndRef = useRef(false);
  const didCloseRoomRef = useRef(false);
  const outgoingDeadlineRef = useRef<number | null>(null);
  const status = useCallStore((state) => state.status);
  const session = useCallStore((state) => state.session);
  const errorMessage = useCallStore((state) => state.errorMessage);
  const connectedAt = useCallStore((state) => state.connectedAt);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const duration = useCallTimer(connectedAt);
  const tracks = useTracks([Track.Source.Camera, Track.Source.Microphone]);
  const { localParticipant } = useLocalParticipant();
  const connectionState = useConnectionState();
  useOutgoingRingback();

  const closeRoom = useCallback(() => {
    if (didCloseRoomRef.current) return;
    didCloseRoomRef.current = true;
    try {
      void room.disconnect().catch(async () => {
        try {
          await room.disconnect();
        } catch {
          console.warn("Không thể đóng phòng LiveKit hoàn toàn.");
        }
      });
    } catch {
      console.warn("Không thể đóng phòng LiveKit hoàn toàn.");
    }
    // Không phụ thuộc vào RoomEvent.Disconnected: lúc đang kết nối event này
    // có thể không tới, khiến overlay và phiên LiveKit bị giữ lại.
    onEnded();
  }, [onEnded, room]);

  useEffect(() => {
    bubbleX.value = Math.max(
      12,
      Math.min(bubbleX.value, width - bubbleWidth - 12),
    );
    bubbleY.value = Math.max(
      insets.top + 8,
      Math.min(
        bubbleY.value,
        height - insets.bottom - FLOATING_BUBBLE_HEIGHT - 8,
      ),
    );
  }, [bubbleWidth, bubbleX, bubbleY, height, insets.bottom, insets.top, width]);

  const dragBubble = Gesture.Pan()
    .minDistance(8)
    .onBegin(() => {
      dragStartX.value = bubbleX.value;
      dragStartY.value = bubbleY.value;
    })
    .onUpdate((event) => {
      bubbleX.value = Math.max(
        12,
        Math.min(
          dragStartX.value + event.translationX,
          width - bubbleWidth - 12,
        ),
      );
      bubbleY.value = Math.max(
        insets.top + 8,
        Math.min(
          dragStartY.value + event.translationY,
          height - insets.bottom - FLOATING_BUBBLE_HEIGHT - 8,
        ),
      );
    });
  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bubbleX.value }, { translateY: bubbleY.value }],
  }));

  useEffect(() => {
    latestStatusRef.current = status;
  }, [status]);

  useEffect(() => {
    socketRef.current = socket;
  }, [socket]);

  useEffect(
    () => () => {
      const latestStatus = latestStatusRef.current;
      if (didSignalEndRef.current || TERMINAL_STATUSES.includes(latestStatus))
        return;
      socketRef.current?.emit(
        latestStatus === "OUTGOING_RINGING"
          ? "call_cancel"
          : useCallStore.getState().session?.callMode === "GROUP"
            ? "call_leave"
            : "call_end",
        { callId },
      );
    },
    [callId],
  );

  useEffect(() => {
    if (status !== "OUTGOING_RINGING") {
      outgoingDeadlineRef.current = null;
      return;
    }
    outgoingDeadlineRef.current ??= Date.now() + OUTGOING_RING_TIMEOUT_MS;
    const timeout = setTimeout(
      () => {
        socket?.emit("call_cancel", { callId, reason: "MISSED" });
        setTerminalStatus("MISSED", "Không có người trả lời.");
      },
      Math.max(0, outgoingDeadlineRef.current - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [callId, setTerminalStatus, socket, status]);

  useEffect(() => {
    if (!TERMINAL_STATUSES.includes(status)) return;
    const timeout = setTimeout(closeRoom, 1_200);
    return () => clearTimeout(timeout);
  }, [closeRoom, status]);

  useEffect(() => {
    if (status !== "CONNECTED" || !socket) return;
    const sendHeartbeat = () => socket.emit("call_heartbeat", { callId });
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 25_000);
    return () => clearInterval(interval);
  }, [callId, socket, status]);

  const remoteVideoTrack = tracks.find(
    (item) =>
      item.source === Track.Source.Camera &&
      item.participant.identity !== room.localParticipant.identity,
  );
  const localVideoTrack = tracks.find(
    (item) =>
      item.source === Track.Source.Camera &&
      item.participant.identity === room.localParticipant.identity,
  );
  const isVideoCall = session?.callType === "VIDEO";
  const isGroupCall = session?.callMode === "GROUP";
  const isTerminal = TERMINAL_STATUSES.includes(status);

  const handleDisconnect = () => {
    if (didSignalEndRef.current) return;
    didSignalEndRef.current = true;
    socket?.emit(
      status === "OUTGOING_RINGING"
        ? "call_cancel"
        : session?.callMode === "GROUP"
          ? "call_leave"
          : "call_end",
      { callId },
    );
    setTerminalStatus("ENDED");
    closeRoom();
  };

  const handleFlipCamera = async () => {
    const nextFacingMode = facingMode === "user" ? "environment" : "user";
    await localParticipant.setCameraEnabled(false);
    await localParticipant.setCameraEnabled(true, {
      facingMode: nextFacingMode,
    });
    setFacingMode(nextFacingMode);
  };

  const handleToggleSpeaker = async () => {
    const nextEnabled = !speakerEnabled;
    const output =
      Platform.OS === "ios"
        ? nextEnabled
          ? "force_speaker"
          : "default"
        : nextEnabled
          ? "speaker"
          : "earpiece";
    const available = await AudioSession.getAudioOutputs();
    if (!available.includes(output)) {
      throw new Error("Đầu ra âm thanh không khả dụng");
    }
    await AudioSession.selectAudioOutput(output);
    setSpeakerEnabled(nextEnabled);
  };

  if (minimized) {
    const displayName =
      session?.displayName || session?.callerName || "Người thân";
    const avatarUrl = session?.displayAvatarUrl || session?.callerAvatarUrl;
    return (
      <View pointerEvents="box-none" style={{ flex: 1 }}>
        <Animated.View
          pointerEvents="auto"
          style={[
            bubbleStyle,
            {
              position: "absolute",
              top: 0,
              left: 0,
              width: bubbleWidth,
              minHeight: FLOATING_BUBBLE_HEIGHT,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              borderRadius: 24,
              backgroundColor: "#202637",
              padding: 10,
              elevation: 12,
            },
          ]}
        >
          <GestureDetector gesture={dragBubble}>
            <View
              accessible
              accessibilityLabel={t("call.drag")}
              style={{
                flex: 1,
                minHeight: 48,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={{ width: 40, height: 40, borderRadius: 20 }}
                />
              ) : (
                <Ionicons name="person-circle" size={40} color="#D9F99D" />
              )}
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{ color: "white", fontWeight: "700" }}
                >
                  {displayName}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{ color: "#CBD5E1", fontSize: 12 }}
                >
                  {status === "CONNECTED" ? duration : t("call.calling")}
                </Text>
              </View>
            </View>
          </GestureDetector>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("call.expand")}
            onPress={onExpand}
            style={{
              width: 44,
              height: 48,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="expand" size={22} color="white" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("call.end")}
            onPress={handleDisconnect}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: "#FF493F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="call"
              size={23}
              color="white"
              style={{ transform: [{ rotate: "135deg" }] }}
            />
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#101827]" edges={["top", "bottom"]}>
      <CallStage
        onMinimize={onMinimize}
        displayName={
          session?.displayName || session?.callerName || "Người thân"
        }
        avatarUrl={session?.displayAvatarUrl || session?.callerAvatarUrl}
        status={status}
        duration={duration}
        errorMessage={errorMessage}
        isReconnecting={connectionState === "reconnecting"}
        remoteVideo={
          isGroupCall ? (
            <GroupCallGrid isVideoCall={isVideoCall} />
          ) : remoteVideoTrack && isVideoCall ? (
            <VideoTrack
              trackRef={remoteVideoTrack}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
              }}
              objectFit="cover"
            />
          ) : undefined
        }
        localVideo={
          !isGroupCall && localVideoTrack && isVideoCall ? (
            <VideoTrack
              trackRef={localVideoTrack}
              style={{
                position: "absolute",
                right: 18,
                top: 18,
                width: 112,
                height: 160,
                borderRadius: 20,
              }}
              objectFit="cover"
            />
          ) : undefined
        }
        controls={
          <CallControls
            microphoneEnabled={localParticipant.isMicrophoneEnabled}
            cameraEnabled={localParticipant.isCameraEnabled}
            isVideoCall={isVideoCall}
            speakerEnabled={speakerEnabled}
            disabled={isTerminal || isDeviceActionPending}
            onToggleSpeaker={() =>
              runDeviceAction(handleToggleSpeaker, "Không thể đổi loa ngoài.")
            }
            onToggleMicrophone={() =>
              runDeviceAction(
                () =>
                  localParticipant.setMicrophoneEnabled(
                    !localParticipant.isMicrophoneEnabled,
                  ),
                "Không thể thay đổi trạng thái micrô.",
              )
            }
            onToggleCamera={() =>
              runDeviceAction(
                () =>
                  localParticipant.setCameraEnabled(
                    !localParticipant.isCameraEnabled,
                  ),
                "Không thể thay đổi trạng thái camera.",
              )
            }
            onFlipCamera={() =>
              runDeviceAction(
                handleFlipCamera,
                "Không thể chuyển camera trước hoặc sau.",
              )
            }
            onDisconnect={handleDisconnect}
          />
        }
      />
    </SafeAreaView>
  );
};
