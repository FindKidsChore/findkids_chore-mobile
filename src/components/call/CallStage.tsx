import type { ReactNode } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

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
}: CallStageProps) => {
  const isRinging = status === "OUTGOING_RINGING" || status === "CONNECTING";

  return (
    <View className="flex-1 overflow-hidden bg-[#101827]">
      {remoteVideo || (
        <LinearGradient
          colors={["#172033", "#101827", "#18251F"]}
          locations={[0, 0.58, 1]}
          className="flex-1 items-center justify-center px-8"
        >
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
        </LinearGradient>
      )}

      {remoteVideo && (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(15,23,42,0.55)", "transparent", "rgba(2,6,23,0.82)"]}
            locations={[0, 0.5, 1]}
            className="absolute inset-0"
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
      <View className="absolute bottom-7 left-0 right-0 items-center px-4">
        {controls}
      </View>
    </View>
  );
};
