import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import { ParticipantAvatar } from "./ParticipantAvatar";
import { CallStatus } from "./CallStatus";
import type { CallStatus as CallStatusType } from "../../store/useCallStore";

interface CallStageProps {
  displayName: string;
  avatarUrl?: string;
  status: CallStatusType;
  duration: string;
  errorMessage: string | null;
  isReconnecting?: boolean;
  remoteVideo?: ReactNode;
  localVideo?: ReactNode;
  controls: ReactNode;
  onMinimize: () => void;
}

export const CallStage = ({
  displayName,
  avatarUrl,
  status,
  duration,
  errorMessage,
  isReconnecting,
  remoteVideo,
  localVideo,
  controls,
  onMinimize,
}: CallStageProps) => {
  const isRinging = status === "OUTGOING_RINGING" || status === "CONNECTING";

  return (
    <View style={{ flex: 1, overflow: "hidden", backgroundColor: "#101827" }}>
      {remoteVideo || (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 32,
          }}
        >
          {avatarUrl && (
            <Image
              source={{ uri: avatarUrl }}
              blurRadius={42}
              resizeMode="cover"
              style={[
                StyleSheet.absoluteFill,
                { width: "100%", height: "100%", opacity: 0.5 },
              ]}
            />
          )}
          <LinearGradient
            colors={["rgba(36,32,29,0.82)", "rgba(34,31,37,0.74)", "#171d2b"]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <ParticipantAvatar
            name={displayName}
            avatarUrl={avatarUrl}
            isRinging={isRinging}
          />
          <CallStatus
            status={status}
            duration={duration}
            errorMessage={errorMessage}
            isReconnecting={isReconnecting}
          />
        </View>
      )}

      {remoteVideo && (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(15,23,42,0.55)", "transparent", "rgba(2,6,23,0.82)"]}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View className="absolute left-5 top-4">
            <CallStatus
              status={status}
              duration={duration}
              errorMessage={errorMessage}
              isReconnecting={isReconnecting}
            />
          </View>
        </>
      )}

      {localVideo}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Thu nhỏ cuộc gọi"
        onPress={onMinimize}
        style={{
          position: "absolute",
          top: 18,
          left: 20,
          zIndex: 10,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: "#5B5B5D",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="contract" size={25} color="#FFFFFF" />
      </Pressable>
      <View
        style={{
          position: "absolute",
          bottom: 32,
          left: 0,
          right: 0,
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        {controls}
      </View>
    </View>
  );
};
