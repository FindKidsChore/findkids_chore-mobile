import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  LiveKitRoom,
  VideoTrack,
  AudioTrack,
  RoomEvent,
  TrackToggle,
  DisconnectButton,
  useRoomContext,
  useTracks,
  TrackReferenceOrPlaceholder,
} from "@livekit/react-native";
import { Track } from "livekit-client";
import { useCallStore } from "../src/store/useCallStore";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

export default function CallScreen() {
  const router = useRouter();
  const { url, token } = useLocalSearchParams<{ url: string; token: string }>();
  const { endCall } = useCallStore();

  if (!url || !token) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <Text className="text-white text-lg font-bold">
          Lỗi kết nối Cuộc gọi
        </Text>
        <TouchableOpacity
          className="mt-4 bg-rose-500 px-6 py-3 rounded-full"
          onPress={() => router.back()}
        >
          <Text className="text-white font-bold">Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={url}
      token={token}
      connect={true}
      options={{
        adaptiveStream: true,
        dynacast: true,
      }}
      onDisconnected={() => {
        endCall();
        router.back();
      }}
    >
      <CallView />
    </LiveKitRoom>
  );
}

function CallView() {
  const room = useRoomContext();
  const { callType } = useCallStore();
  const router = useRouter();

  // Lấy các track của người khác (Remote) và của mình (Local)
  const tracks = useTracks([Track.Source.Camera, Track.Source.Microphone]);

  const remoteVideoTrack = tracks.find(
    (t) =>
      t.source === Track.Source.Camera &&
      t.participant.identity !== room.localParticipant.identity,
  );

  const localVideoTrack = tracks.find(
    (t) =>
      t.source === Track.Source.Camera &&
      t.participant.identity === room.localParticipant.identity,
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-900">
      <View className="flex-1 relative">
        {/* Remote Video (Toàn màn hình) */}
        {remoteVideoTrack && callType === "VIDEO" ? (
          <VideoTrack
            trackRef={remoteVideoTrack}
            className="absolute top-0 left-0 w-full h-full"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View className="absolute top-0 left-0 w-full h-full flex-1 items-center justify-center bg-slate-800">
            <Ionicons name="person" size={80} color="#94A3B8" />
            <Text className="text-slate-400 mt-4 text-lg">
              {callType === "VIDEO"
                ? "Đang đợi đối phương bật Camera..."
                : "Cuộc gọi Thoại"}
            </Text>
          </View>
        )}

        {/* Local Video (Góc màn hình) */}
        {localVideoTrack && callType === "VIDEO" && (
          <View className="absolute top-4 right-4 w-28 h-40 bg-slate-700 rounded-xl overflow-hidden border-2 border-white/20">
            <VideoTrack
              trackRef={localVideoTrack}
              className="w-full h-full"
              style={{ width: "100%", height: "100%" }}
            />
          </View>
        )}

        {/* Controls (Phía dưới màn hình) */}
        <View className="absolute bottom-10 left-0 w-full flex-row justify-evenly items-center px-6">
          <TrackToggle source={Track.Source.Microphone} />
          {callType === "VIDEO" && <TrackToggle source={Track.Source.Camera} />}
          <DisconnectButton>
            <View className="w-16 h-16 bg-rose-500 rounded-full items-center justify-center">
              <Ionicons
                name="call"
                size={28}
                color="white"
                style={{ transform: [{ rotate: "135deg" }] }}
              />
            </View>
          </DisconnectButton>
        </View>
      </View>
    </SafeAreaView>
  );
}
