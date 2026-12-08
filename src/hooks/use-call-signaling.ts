import { useEffect } from "react";

import { useSocket } from "./useSocket";
import { useCallStore, type CallSession } from "../store/useCallStore";
import { dismissNativeCall } from "../services/nativeIncomingCall";

export const useCallSignaling = () => {
  const { socket } = useSocket();
  const setIncomingCall = useCallStore((state) => state.setIncomingCall);
  const setConnected = useCallStore((state) => state.setConnected);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);

  useEffect(() => {
    if (!socket) return;

    const matchesCurrentCall = (callId?: string) =>
      Boolean(callId && callId === useCallStore.getState().session?.callId);
    const resetRingingCallLater = () => {
      if (useCallStore.getState().status === "INCOMING_RINGING") {
        setTimeout(resetCallState, 1_200);
      }
    };
    const onCallIncoming = (session: CallSession) => {
      if (useCallStore.getState().status === "IDLE") setIncomingCall(session);
    };
    const onCallAccepted = ({
      callId,
      acceptedBy,
      callMode,
    }: {
      callId: string;
      acceptedBy: string;
      callMode?: "DIRECT" | "GROUP";
    }) => {
      if (callMode !== "GROUP") dismissNativeCall(callId);
      if (!matchesCurrentCall(callId)) return;
      const status = useCallStore.getState().status;
      if (status === "OUTGOING_RINGING" || status === "CONNECTING") {
        setConnected();
      } else if (
        callMode === "GROUP" &&
        status === "INCOMING_RINGING" &&
        acceptedBy !== useCallStore.getState().session?.callerId
      ) {
        // Thành viên khác vào conference không làm đóng chuông của người đang được mời.
        return;
      } else {
        // Thiết bị khác của cùng tài khoản đã nhận nên thiết bị này phải đóng banner.
        resetCallState();
      }
    };
    const onCallRejected = ({
      callId,
      isFinal,
    }: {
      callId: string;
      isFinal: boolean;
    }) => {
      if (matchesCurrentCall(callId) && isFinal) {
        setTerminalStatus("REJECTED", "Người thân đã từ chối cuộc gọi.");
      }
    };
    const onCallBusy = ({ callId }: { callId: string }) => {
      if (matchesCurrentCall(callId)) {
        setTerminalStatus("BUSY", "Người thân đang trong một cuộc gọi khác.");
      }
    };
    const onCallEnded = ({ callId }: { callId: string }) => {
      dismissNativeCall(callId);
      if (!matchesCurrentCall(callId)) return;
      resetRingingCallLater();
      setTerminalStatus("ENDED");
    };
    const onCallCancelled = ({ callId }: { callId: string }) => {
      dismissNativeCall(callId);
      if (!matchesCurrentCall(callId)) return;
      resetRingingCallLater();
      setTerminalStatus("MISSED", "Cuộc gọi đã bị hủy.");
    };
    const onCallError = ({
      callId,
      message,
    }: {
      callId: string;
      message?: string;
    }) => {
      if (matchesCurrentCall(callId)) {
        setTerminalStatus("FAILED", message || "Không thể bắt đầu cuộc gọi.");
      }
    };

    socket.on("call_incoming", onCallIncoming);
    socket.on("call_accepted", onCallAccepted);
    socket.on("call_rejected", onCallRejected);
    socket.on("call_busy", onCallBusy);
    socket.on("call_ended", onCallEnded);
    socket.on("call_cancelled", onCallCancelled);
    socket.on("call_error", onCallError);
    return () => {
      socket.off("call_incoming", onCallIncoming);
      socket.off("call_accepted", onCallAccepted);
      socket.off("call_rejected", onCallRejected);
      socket.off("call_busy", onCallBusy);
      socket.off("call_ended", onCallEnded);
      socket.off("call_cancelled", onCallCancelled);
      socket.off("call_error", onCallError);
    };
  }, [
    resetCallState,
    setConnected,
    setIncomingCall,
    setTerminalStatus,
    socket,
  ]);

  return socket;
};
