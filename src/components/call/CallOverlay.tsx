import { useTranslation } from "../../i18n/useTranslation";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { usePathname, useRouter } from "expo-router";
import Constants, { ExecutionEnvironment } from "expo-constants";

import { useCallStore } from "../../store/useCallStore";
import { useSocket } from "../../hooks/useSocket";

interface NativeCallProps {
  callId: string;
  callType: "AUDIO" | "VIDEO";
  wsUrl: string;
  token: string;
  minimized: boolean;
  onMinimize: () => void;
  onExpand: () => void;
  onEnded: () => void;
  onCancelPreparation: () => void;
}

const TERMINAL_STATUSES = ["REJECTED", "BUSY", "MISSED", "FAILED", "ENDED"];

const NativeCall = lazy(async () => {
  const { LiveKitRoom, registerGlobals } =
    await import("@livekit/react-native");
  const { CallRoom } = await import("./CallRoom");
  const { createCallAudioSession } =
    await import("../../services/callAudioSession");
  registerGlobals();

  const Content = ({
    callId,
    callType,
    wsUrl,
    token,
    minimized,
    onMinimize,
    onExpand,
    onEnded,
    onCancelPreparation,
  }: NativeCallProps) => {
    const { t } = useTranslation();
    const [audio, setAudio] = useState<{
      session: ReturnType<typeof createCallAudioSession>;
      speakerEnabled: boolean;
    } | null>(null);
    const status = useCallStore((state) => state.status);
    const errorMessage = useCallStore((state) => state.errorMessage);
    const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
    const handleError = useCallback(() => {
      if (useCallStore.getState().session?.callId === callId) {
        setTerminalStatus("FAILED", "Kết nối cuộc gọi bị gián đoạn.");
      }
    }, [callId, setTerminalStatus]);
    const handleMediaDeviceFailure = useCallback(() => {
      if (useCallStore.getState().session?.callId === callId) {
        setTerminalStatus("FAILED", "Không thể truy cập micrô hoặc camera.");
      }
    }, [callId, setTerminalStatus]);

    useEffect(() => {
      let disposed = false;
      const session = createCallAudioSession();
      void session.ready
        .then((initialRoute) => {
          if (!disposed && initialRoute) setAudio({ session, ...initialRoute });
        })
        .catch(() => {
          void session
            .stop()
            .catch(() =>
              console.warn("Không thể đóng phiên âm thanh cuộc gọi."),
            );
          if (!disposed && useCallStore.getState().session?.callId === callId) {
            setTerminalStatus("FAILED", "Không thể mở âm thanh cuộc gọi.");
          }
        });
      return () => {
        disposed = true;
        void session
          .stop()
          .catch(() => console.warn("Không thể đóng phiên âm thanh cuộc gọi."));
      };
    }, [callId, setTerminalStatus]);

    useEffect(() => {
      if (audio || !TERMINAL_STATUSES.includes(status)) return;
      const timeout = setTimeout(onEnded, 1_200);
      return () => clearTimeout(timeout);
    }, [audio, onEnded, status]);

    if (!audio) {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: "#101827",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {!TERMINAL_STATUSES.includes(status) && (
            <ActivityIndicator size="large" color="#A3E635" />
          )}
          <Text style={{ color: "white", marginTop: 16 }}>
            {errorMessage || t("call.preparing")}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("call.cancel")}
            onPress={onCancelPreparation}
            style={{ padding: 20, minHeight: 48 }}
          >
            <Text style={{ color: "white" }}>{t("call.cancel")}</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <LiveKitRoom
        serverUrl={wsUrl}
        token={token}
        connect
        audio
        video={callType === "VIDEO"}
        options={{ adaptiveStream: true, dynacast: true }}
        onError={handleError}
        onMediaDeviceFailure={handleMediaDeviceFailure}
        onDisconnected={onEnded}
      >
        <CallRoom
          callId={callId}
          audioSession={audio.session}
          initialSpeakerEnabled={audio.speakerEnabled}
          minimized={minimized}
          onMinimize={onMinimize}
          onExpand={onExpand}
          onEnded={onEnded}
        />
      </LiveKitRoom>
    );
  };
  return { default: Content };
});

export function CallOverlay() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const { socket } = useSocket();
  const session = useCallStore((state) => state.session);
  const credentials = useCallStore((state) => state.credentials);
  const resetCallState = useCallStore((state) => state.resetCallState);
  const [minimized, setMinimized] = useState(false);
  const closedCallIdRef = useRef<string | null>(null);

  useEffect(() => {
    setMinimized(false);
  }, [session?.callId]);

  if (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    !session ||
    !credentials
  )
    return null;

  const leaveCallScreen = () => {
    if (pathname === "/call") {
      router.canGoBack() ? router.back() : router.replace("/");
    }
  };
  const cancelBeforeReady = () => {
    closedCallIdRef.current = session.callId;
    const status = useCallStore.getState().status;
    socket?.emit(
      status === "PREPARING" || status === "OUTGOING_RINGING"
        ? "call_cancel"
        : session.callMode === "GROUP"
          ? "call_leave"
          : "call_end",
      { callId: session.callId },
    );
    resetCallState();
    leaveCallScreen();
  };
  const handleEnded = () => {
    if (closedCallIdRef.current === session.callId) return;
    closedCallIdRef.current = session.callId;
    resetCallState();
    setMinimized(false);
    leaveCallScreen();
  };
  const handleMinimize = () => {
    setMinimized(true);
    leaveCallScreen();
  };
  const handleExpand = () => {
    setMinimized(false);
    if (pathname !== "/call")
      router.push({ pathname: "/call", params: { callId: session.callId } });
  };

  return (
    <View
      pointerEvents={minimized ? "box-none" : "auto"}
      style={StyleSheet.absoluteFill}
    >
      <Suspense
        fallback={
          <View
            style={{
              flex: 1,
              backgroundColor: "#101827",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="large" color="#A3E635" />
            <Text style={{ color: "white", marginTop: 16 }}>
              {t("call.preparing")}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("call.cancel")}
              onPress={cancelBeforeReady}
              style={{
                marginTop: 28,
                minHeight: 48,
                borderRadius: 24,
                backgroundColor: "#FF493F",
                paddingHorizontal: 28,
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "white", fontWeight: "700" }}>
                {t("call.cancel")}
              </Text>
            </Pressable>
          </View>
        }
      >
        <NativeCall
          key={session.callId}
          callId={session.callId}
          callType={session.callType}
          wsUrl={credentials.wsUrl}
          token={credentials.token}
          minimized={minimized}
          onMinimize={handleMinimize}
          onExpand={handleExpand}
          onEnded={handleEnded}
          onCancelPreparation={cancelBeforeReady}
        />
      </Suspense>
    </View>
  );
}
