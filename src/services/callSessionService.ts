import { customInstance } from "../api/axios";
import type { CallMode, CallSession, CallType } from "../store/useCallStore";

interface ServerCallSession {
  callId: string;
  threadId: string;
  roomName: string;
  callerId: string;
  callerName: string;
  callerAvatarUrl?: string;
  callType: CallType;
  callMode: CallMode;
  status: "RINGING" | "CONNECTED";
  createdAt?: string;
}

export const getCallSession = (callId: string) =>
  customInstance<ServerCallSession>({
    url: `/chat/call/session/${encodeURIComponent(callId)}`,
    method: "GET",
  });

export const toIncomingCallSession = (
  session: ServerCallSession,
): CallSession => ({
  callId: session.callId,
  threadId: session.threadId,
  roomName: session.roomName,
  callerId: session.callerId,
  callerName: session.callerName,
  callerAvatarUrl: session.callerAvatarUrl,
  callType: session.callType,
  callMode: session.callMode,
  createdAt: session.createdAt,
});
