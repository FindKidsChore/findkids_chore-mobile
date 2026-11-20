import { ActivityIndicator, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { CallStatus as CallStatusType } from "../../store/useCallStore";

interface CallStatusProps {
  status: CallStatusType;
  duration: string;
  errorMessage: string | null;
  isReconnecting?: boolean;
}

const TERMINAL_STATUSES: CallStatusType[] = [
  "REJECTED",
  "BUSY",
  "MISSED",
  "FAILED",
  "ENDED",
];

export const CallStatus = ({
  status,
  duration,
  errorMessage,
  isReconnecting,
}: CallStatusProps) => {
  const isTerminal = TERMINAL_STATUSES.includes(status);
  const label = isReconnecting
    ? "Mạng yếu, đang kết nối lại…"
    : status === "PREPARING"
      ? "Đang chuẩn bị…"
      : status === "OUTGOING_RINGING"
        ? "Đang gọi…"
        : status === "CONNECTING"
          ? "Đang kết nối…"
          : status === "CONNECTED"
            ? duration
            : errorMessage || "Cuộc gọi đã kết thúc";

  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      className="mt-3 flex-row items-center justify-center gap-2 px-4 py-2"
    >
      {status === "OUTGOING_RINGING" ? (
        <Ionicons name="call-outline" size={18} color="#D1D5DB" />
      ) : (!isTerminal && status !== "CONNECTED") || isReconnecting ? (
        <ActivityIndicator size="small" color="#D1D5DB" />
      ) : null}
      <Text className="text-base font-medium text-gray-300">{label}</Text>
    </View>
  );
};
