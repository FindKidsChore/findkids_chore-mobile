import { ActivityIndicator, Text, View } from "react-native";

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
        ? "Đang đổ chuông…"
        : status === "CONNECTING"
          ? "Đang kết nối…"
          : status === "CONNECTED"
            ? duration
            : errorMessage || "Cuộc gọi đã kết thúc";

  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      className="mt-3 flex-row items-center gap-2 rounded-full bg-slate-950/45 px-4 py-2"
    >
      {(!isTerminal && status !== "CONNECTED") || isReconnecting ? (
        <ActivityIndicator size="small" color="#D9F99D" />
      ) : null}
      <Text className="text-base font-medium text-slate-200">{label}</Text>
    </View>
  );
};
