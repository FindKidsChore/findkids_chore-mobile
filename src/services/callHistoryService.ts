import { customInstance } from "../api/axios";
import type { CallType } from "../store/useCallStore";

export interface CallHistoryItem {
  id: string;
  callId: string;
  threadId: string;
  callerId: string;
  targetUserIds: string[];
  acceptedBy?: string;
  callType: CallType;
  status:
    | "RINGING"
    | "CONNECTED"
    | "REJECTED"
    | "MISSED"
    | "CANCELLED"
    | "ENDED"
    | "FAILED";
  startedAt: string;
  connectedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
}

export const getCallHistory = () =>
  customInstance<CallHistoryItem[]>({
    url: "/chat/call/history",
    method: "GET",
    params: { limit: 100 },
  });
