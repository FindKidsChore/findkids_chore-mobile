import { create } from "zustand";

export type CallType = "AUDIO" | "VIDEO";
export type CallMode = "DIRECT" | "GROUP";
export type CallStatus =
  | "IDLE"
  | "PREPARING"
  | "OUTGOING_RINGING"
  | "INCOMING_RINGING"
  | "CONNECTING"
  | "CONNECTED"
  | "REJECTED"
  | "BUSY"
  | "MISSED"
  | "FAILED"
  | "ENDED";

export interface CallSession {
  callId: string;
  threadId: string;
  roomName: string;
  callerId: string;
  callerName: string;
  callerAvatarUrl?: string;
  // Local presentation: the peer for a direct call, or the family for a group.
  displayName?: string;
  displayAvatarUrl?: string;
  callType: CallType;
  callMode: CallMode;
  createdAt?: string;
}

interface LiveKitCredentials {
  token: string;
  wsUrl: string;
}

interface CallState {
  status: CallStatus;
  session: CallSession | null;
  credentials: LiveKitCredentials | null;
  errorMessage: string | null;
  connectedAt: number | null;
  answerRequested: boolean;
  requestAnswer: () => void;
  clearAnswerRequest: () => void;
  setPreparingCall: (session: CallSession) => void;
  setIncomingCall: (session: CallSession) => void;
  setOutgoingCall: (session: CallSession) => void;
  setConnecting: () => void;
  setCredentials: (credentials: LiveKitCredentials) => void;
  setConnected: () => void;
  setTerminalStatus: (
    status: Extract<
      CallStatus,
      "REJECTED" | "BUSY" | "MISSED" | "FAILED" | "ENDED"
    >,
    errorMessage?: string,
  ) => void;
  resetCallState: () => void;
}

const INITIAL_STATE = {
  status: "IDLE" as const,
  session: null,
  credentials: null,
  errorMessage: null,
  connectedAt: null,
  answerRequested: false,
};

export const useCallStore = create<CallState>((set) => ({
  ...INITIAL_STATE,
  requestAnswer: () => set({ answerRequested: true }),
  clearAnswerRequest: () => set({ answerRequested: false }),
  setPreparingCall: (session) =>
    set({
      answerRequested: false,
      status: "PREPARING",
      session,
      credentials: null,
      errorMessage: null,
      connectedAt: null,
    }),
  setIncomingCall: (session) =>
    set({
      answerRequested: false,
      status: "INCOMING_RINGING",
      // Signaling may retain the caller device's display fields for its callee.
      // On this receiving device the direct-call peer is always the caller.
      session:
        session.callMode === "DIRECT"
          ? {
              ...session,
              displayName: session.callerName,
              displayAvatarUrl: session.callerAvatarUrl,
            }
          : session,
      credentials: null,
      errorMessage: null,
      connectedAt: null,
    }),
  setOutgoingCall: (session) =>
    set({
      answerRequested: false,
      status: "OUTGOING_RINGING",
      session,
      credentials: null,
      errorMessage: null,
      connectedAt: null,
    }),
  setConnecting: () => set({ status: "CONNECTING", errorMessage: null }),
  setCredentials: (credentials) => set({ credentials }),
  setConnected: () =>
    set({ status: "CONNECTED", connectedAt: Date.now(), errorMessage: null }),
  setTerminalStatus: (status, errorMessage) =>
    set({ status, errorMessage: errorMessage || null }),
  resetCallState: () => set(INITIAL_STATE),
}));
