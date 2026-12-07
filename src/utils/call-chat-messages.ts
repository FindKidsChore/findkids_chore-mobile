import type { CallHistoryItem } from "../services/callHistoryService";
import type { Message } from "../components/chat/MessageBubble";

const clock = (value: string) =>
  new Date(value).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const duration = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const rest = safe % 60;
  return hours
    ? `${hours} giờ ${minutes} phút ${rest} giây`
    : `${minutes} phút ${rest} giây`;
};

export function callToChatMessage(
  call: CallHistoryItem,
  userId: string,
  sender: string,
  avatar?: string,
): Message | null {
  if (!call.startedAt || !Number.isFinite(Date.parse(call.startedAt)))
    return null;
  if (call.status === "RINGING" || call.status === "CONNECTED") return null;

  const isMe = call.callerId === userId;
  const time = clock(call.endedAt || call.startedAt);
  let content: string;
  if (call.status === "CANCELLED") {
    content = isMe ? "Bạn đã hủy cuộc gọi" : "Cuộc gọi đã bị hủy";
  } else if (
    call.status === "MISSED" ||
    call.status === "REJECTED" ||
    call.status === "FAILED"
  ) {
    content = isMe ? "Cuộc gọi không được trả lời" : "Bạn bị nhỡ cuộc gọi";
  } else if (call.status === "ENDED") {
    content = isMe ? "Cuộc gọi đi" : "Cuộc gọi thoại đến";
    if (call.callType === "VIDEO")
      content = isMe ? "Cuộc gọi video đi" : "Cuộc gọi video đến";
  } else {
    return null;
  }

  return {
    id: `call-${call.callId}`,
    sender,
    avatar,
    content,
    duration:
      call.status === "ENDED" && call.connectedAt
        ? duration(call.durationSeconds ?? 0)
        : undefined,
    isMe,
    timestamp: time,
    type: "call",
    createdAt: call.endedAt || call.startedAt,
    isNew: false,
    isFirstInGroup: true,
    isLastInGroup: true,
  };
}
