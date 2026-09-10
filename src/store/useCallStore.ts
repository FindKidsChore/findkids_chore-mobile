import { create } from "zustand";

export type CallType = "AUDIO" | "VIDEO" | null;

interface CallState {
  isIncoming: boolean;
  isCalling: boolean;
  roomId: string | null;
  callerId: string | null;
  callerName: string | null;
  callType: CallType;

  // Actions
  setIncomingCall: (
    roomId: string,
    callerId: string,
    callerName: string,
    callType: CallType,
  ) => void;
  setOutgoingCall: (roomId: string, callType: CallType) => void;
  acceptCall: () => void;
  rejectCall: () => void;
  endCall: () => void;
  resetCallState: () => void;
}

export const useCallStore = create<CallState>((set) => ({
  isIncoming: false,
  isCalling: false,
  roomId: null,
  callerId: null,
  callerName: null,
  callType: null,

  setIncomingCall: (roomId, callerId, callerName, callType) =>
    set({
      isIncoming: true,
      roomId,
      callerId,
      callerName,
      callType,
      isCalling: false,
    }),

  setOutgoingCall: (roomId, callType) =>
    set({
      isCalling: true,
      roomId,
      callType,
      isIncoming: false,
    }),

  acceptCall: () =>
    set({
      isIncoming: false,
      isCalling: true,
    }),

  rejectCall: () =>
    set({
      isIncoming: false,
      isCalling: false,
      roomId: null,
      callerId: null,
      callerName: null,
      callType: null,
    }),

  endCall: () =>
    set({
      isIncoming: false,
      isCalling: false,
      roomId: null,
      callerId: null,
      callerName: null,
      callType: null,
    }),

  resetCallState: () =>
    set({
      isIncoming: false,
      isCalling: false,
      roomId: null,
      callerId: null,
      callerName: null,
      callType: null,
    }),
}));
