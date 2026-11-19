import { lazy, Suspense, useEffect } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCallStore } from "../src/store/useCallStore";

interface NativeCallContentProps {
  callId: string;
  callType: "AUDIO" | "VIDEO";
  wsUrl: string;
  token: string;
}

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Không nạp native LiveKit SDK trong Expo Go vì module WebRTC không tồn tại ở đó.
const NativeCallContent = lazy(async () => {
  const { AudioSession, LiveKitRoom, registerGlobals } =
    await import("@livekit/react-native");
  const { CallRoom } = await import("../src/components/call/CallRoom");

  registerGlobals();

  const NativeCall = ({
    callId,
    callType,
    wsUrl,
    token,
  }: NativeCallContentProps) => {
    const router = useRouter();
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

    return (
      <LiveKitRoom
        serverUrl={wsUrl}
        token={token}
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
    );
  };

  return { default: NativeCall };
});

const CallScreen = () => {
  const router = useRouter();
  const { callId } = useLocalSearchParams<{ callId?: string }>();
  const callType = useCallStore((state) => state.session?.callType);
  const credentials = useCallStore((state) => state.credentials);
  const resetCallState = useCallStore((state) => state.resetCallState);

  if (isExpoGo || !credentials || !callId || !callType) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#101827] px-8">
        <StatusBar style="light" />
        <Ionicons name="cloud-offline" size={64} color="#FDA4AF" />
        <Text className="mt-5 text-center text-xl font-bold text-slate-50">
          {isExpoGo ? "Cuộc gọi không hỗ trợ Expo Go" : "Không thể mở cuộc gọi"}
        </Text>
        {isExpoGo && (
          <Text className="mt-3 text-center text-base leading-6 text-slate-300">
            Hãy mở FindKids Chore bằng Android hoặc iOS Development Build để sử
            dụng LiveKit.
          </Text>
        )}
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
      <Suspense
        fallback={
          <View className="flex-1 items-center justify-center bg-[#101827]">
            <ActivityIndicator size="large" color="#A3E635" />
            <Text className="mt-4 text-slate-200">Đang chuẩn bị cuộc gọi…</Text>
          </View>
        }
      >
        <NativeCallContent
          callId={callId}
          callType={callType}
          wsUrl={credentials.wsUrl}
          token={credentials.token}
        />
      </Suspense>
    </>
  );
};

export default CallScreen;
