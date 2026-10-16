import { useEffect } from "react";
import { Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { AudioSession, LiveKitRoom } from "@livekit/react-native";

import { CallRoom } from "../src/components/call/CallRoom";
import { useCallStore } from "../src/store/useCallStore";

const CallScreen = () => {
  const router = useRouter();
  const { callId } = useLocalSearchParams<{ callId?: string }>();
  const callType = useCallStore((state) => state.session?.callType);
  const credentials = useCallStore((state) => state.credentials);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);

  useEffect(() => {
    AudioSession.startAudioSession().catch((error) => {
      console.error("Không thể mở audio session:", error);
      setTerminalStatus("FAILED", "Không thể mở âm thanh cuộc gọi.");
    });
    return () => {
      AudioSession.stopAudioSession().catch((error) =>
        console.error("Không thể đóng audio session:", error),
      );
    };
  }, [setTerminalStatus]);

  if (!credentials || !callId || !callType) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#101827] px-8">
        <StatusBar style="light" />
        <Ionicons name="cloud-offline" size={64} color="#FDA4AF" />
        <Text className="mt-5 text-center text-xl font-bold text-slate-50">
          Không thể mở cuộc gọi
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Quay lại màn hình trước"
          className="mt-6 min-h-12 rounded-full bg-rose-400 px-7 py-4"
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
    <>
      <StatusBar style="light" />
      <LiveKitRoom
        serverUrl={credentials.wsUrl}
        token={credentials.token}
        connect
        audio
        video={callType === "VIDEO"}
        options={{ adaptiveStream: true, dynacast: true }}
        onError={(error) => {
          console.error("Kết nối LiveKit bị lỗi:", error);
          setTerminalStatus("FAILED", "Kết nối cuộc gọi bị gián đoạn.");
        }}
        onMediaDeviceFailure={() =>
          setTerminalStatus("FAILED", "Không thể truy cập micrô hoặc camera.")
        }
        onDisconnected={() => {
          resetCallState();
          router.canGoBack() ? router.back() : router.replace("/");
        }}
      >
        <CallRoom callId={callId} />
      </LiveKitRoom>
    </>
  );
};

export default CallScreen;
