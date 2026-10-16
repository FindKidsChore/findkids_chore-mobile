import React, { useEffect } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  AudioSession,
  LiveKitRoom,
  VideoTrack,
  useLocalParticipant,
  useRoomContext,
  useTracks,
} from "@livekit/react-native";
import { Track } from "livekit-client";

import { useSocket } from "../src/hooks/useSocket";
import { useCallStore } from "../src/store/useCallStore";

const OUTGOING_TIMEOUT_MS = 30_000;

const CallScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    callId?: string;
  }>();
  const callType = useCallStore((state) => state.session?.callType);
  const credentials = useCallStore((state) => state.credentials);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);

  useEffect(() => {
    // Native audio session phải sống đúng bằng vòng đời phòng để tránh giữ mic/loa.
    AudioSession.startAudioSession().catch((error) => {
      console.error("Không thể khởi tạo audio session:", error);
      setTerminalStatus("FAILED", "Không thể mở âm thanh cuộc gọi.");
    });
    return () => {
      AudioSession.stopAudioSession().catch((error) =>
        console.error("Không thể đóng audio session:", error),
      );
    };
  }, [setTerminalStatus]);

  if (!credentials || !params.callId || !callType) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#111827] px-8">
        <Ionicons name="cloud-offline" size={64} color="#FDA4AF" />
        <Text className="mt-5 text-center text-xl font-bold text-white">
          Không thể mở cuộc gọi
        </Text>
        <TouchableOpacity
          className="mt-6 rounded-full bg-rose-400 px-7 py-4"
          onPress={() => {
            resetCallState();
            router.back();
          }}
        >
          <Text className="font-bold text-slate-900">Quay lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={credentials.wsUrl}
      token={credentials.token}
      connect
      audio
      video={callType === "VIDEO"}
      options={{ adaptiveStream: true, dynacast: true }}
      onError={(error) => {
        console.error("LiveKit connection error:", error);
        setTerminalStatus("FAILED", "Kết nối cuộc gọi bị gián đoạn.");
      }}
      onMediaDeviceFailure={() =>
        setTerminalStatus("FAILED", "Không thể truy cập micrô hoặc camera.")
      }
      onDisconnected={() => {
        resetCallState();
        if (router.canGoBack()) router.back();
        else router.replace("/");
      }}
    >
      <CallView callId={params.callId} />
    </LiveKitRoom>
  );
};

interface CallViewProps {
  callId: string;
}

const CallView = ({ callId }: CallViewProps) => {
  const room = useRoomContext();
  const router = useRouter();
  const { socket } = useSocket();
  const status = useCallStore((state) => state.status);
  const session = useCallStore((state) => state.session);
  const errorMessage = useCallStore((state) => state.errorMessage);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const tracks = useTracks([Track.Source.Camera, Track.Source.Microphone]);
  const { localParticipant } = useLocalParticipant();

  useEffect(() => {
    if (status !== "OUTGOING_RINGING") return;
    const timeout = setTimeout(() => {
      socket?.emit("call_cancel", { callId });
      setTerminalStatus("MISSED", "Không có người trả lời.");
    }, OUTGOING_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [callId, setTerminalStatus, socket, status]);

  useEffect(() => {
    if (["REJECTED", "BUSY", "MISSED", "FAILED", "ENDED"].includes(status)) {
      const timeout = setTimeout(() => room.disconnect(), 1_200);
      return () => clearTimeout(timeout);
    }
  }, [room, status]);

  const remoteVideoTrack = tracks.find(
    (track) =>
      track.source === Track.Source.Camera &&
      track.participant.identity !== room.localParticipant.identity,
  );
  const localVideoTrack = tracks.find(
    (track) =>
      track.source === Track.Source.Camera &&
      track.participant.identity === room.localParticipant.identity,
  );

  const handleDisconnect = () => {
    const event = status === "OUTGOING_RINGING" ? "call_cancel" : "call_end";
    socket?.emit(event, { callId });
    setTerminalStatus("ENDED");
    room.disconnect();
  };

  const isTerminal = ["REJECTED", "BUSY", "MISSED", "FAILED", "ENDED"].includes(
    status,
  );
  const statusLabel =
    status === "OUTGOING_RINGING"
      ? "Đang gọi…"
      : status === "CONNECTING"
        ? "Đang kết nối…"
        : status === "CONNECTED"
          ? "Đã kết nối"
          : errorMessage || "Cuộc gọi đã kết thúc";

  return (
    <SafeAreaView className="flex-1 bg-[#111827]">
      {remoteVideoTrack && session?.callType === "VIDEO" ? (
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
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          <View className="h-32 w-32 items-center justify-center rounded-full bg-lime-300/20">
            <Ionicons name="person" size={72} color="#BEF264" />
          </View>
          <Text className="mt-6 text-center text-2xl font-bold text-white">
            {session?.callerName || "Người thân"}
          </Text>
          <View className="mt-3 flex-row items-center gap-2">
            {!isTerminal && status !== "CONNECTED" && (
              <ActivityIndicator color="#BEF264" />
            )}
            <Text className="text-base text-slate-300">{statusLabel}</Text>
          </View>
        </View>
      )}

      {localVideoTrack && session?.callType === "VIDEO" && (
        <View className="absolute right-5 top-6 h-40 w-28 overflow-hidden rounded-2xl border-2 border-white/30 bg-slate-700">
          <VideoTrack
            trackRef={localVideoTrack}
            style={{ width: "100%", height: "100%" }}
            objectFit="cover"
          />
        </View>
      )}

      <View className="absolute bottom-10 left-0 right-0 flex-row items-center justify-evenly px-6">
        <CallControl
          icon={localParticipant.isMicrophoneEnabled ? "mic" : "mic-off"}
          active={localParticipant.isMicrophoneEnabled}
          onPress={() =>
            localParticipant.setMicrophoneEnabled(
              !localParticipant.isMicrophoneEnabled,
            )
          }
        />
        <CallControl icon="call" destructive onPress={handleDisconnect} large />
        {session?.callType === "VIDEO" && (
          <CallControl
            icon={
              localParticipant.isCameraEnabled ? "videocam" : "videocam-off"
            }
            active={localParticipant.isCameraEnabled}
            onPress={() =>
              localParticipant.setCameraEnabled(
                !localParticipant.isCameraEnabled,
              )
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

interface CallControlProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  active?: boolean;
  destructive?: boolean;
  large?: boolean;
}

const CallControl = ({
  icon,
  onPress,
  active,
  destructive,
  large,
}: CallControlProps) => (
  <TouchableOpacity
    accessibilityRole="button"
    onPress={onPress}
    className={`${large ? "h-18 w-18" : "h-14 w-14"} items-center justify-center rounded-full ${destructive ? "bg-rose-500" : active ? "bg-slate-700" : "bg-rose-400"}`}
    style={large ? { width: 72, height: 72 } : undefined}
  >
    <Ionicons
      name={icon}
      size={large ? 30 : 25}
      color="white"
      style={destructive ? { transform: [{ rotate: "135deg" }] } : undefined}
    />
  </TouchableOpacity>
);

export default CallScreen;
