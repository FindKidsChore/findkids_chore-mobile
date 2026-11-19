import { useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  VideoTrack,
  useLocalParticipant,
  useConnectionState,
  useRoomContext,
  useTracks,
} from "@livekit/react-native";
import { Track } from "livekit-client";

import { CallControls } from "./CallControls";
import { CallStage } from "./CallStage";
import { GroupCallGrid } from "./GroupCallGrid";
import { useCallTimer } from "../../hooks/use-call-timer";
import { useMediaDeviceAction } from "../../hooks/use-media-device-action";
import { useSocket } from "../../hooks/useSocket";
import { useCallStore } from "../../store/useCallStore";

const OUTGOING_TIMEOUT_MS = 30_000;
const TERMINAL_STATUSES = ["REJECTED", "BUSY", "MISSED", "FAILED", "ENDED"];

interface CallRoomProps {
  callId: string;
}

export const CallRoom = ({ callId }: CallRoomProps) => {
  const room = useRoomContext();
  const { socket } = useSocket();
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const { isPending: isDeviceActionPending, run: runDeviceAction } =
    useMediaDeviceAction();
  const latestStatusRef = useRef(useCallStore.getState().status);
  const socketRef = useRef(socket);
  const didSignalEndRef = useRef(false);
  const status = useCallStore((state) => state.status);
  const session = useCallStore((state) => state.session);
  const errorMessage = useCallStore((state) => state.errorMessage);
  const connectedAt = useCallStore((state) => state.connectedAt);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const duration = useCallTimer(connectedAt);
  const tracks = useTracks([Track.Source.Camera, Track.Source.Microphone]);
  const { localParticipant } = useLocalParticipant();
  const connectionState = useConnectionState();

  useEffect(() => {
    latestStatusRef.current = status;
  }, [status]);

  useEffect(() => {
    socketRef.current = socket;
  }, [socket]);

  useEffect(
    () => () => {
      const latestStatus = latestStatusRef.current;
      if (didSignalEndRef.current || TERMINAL_STATUSES.includes(latestStatus))
        return;
      socketRef.current?.emit(
        latestStatus === "OUTGOING_RINGING"
          ? "call_cancel"
          : useCallStore.getState().session?.callMode === "GROUP"
            ? "call_leave"
            : "call_end",
        { callId },
      );
    },
    [callId],
  );

  useEffect(() => {
    if (status !== "OUTGOING_RINGING") return;
    const timeout = setTimeout(() => {
      socket?.emit("call_cancel", { callId, reason: "MISSED" });
      setTerminalStatus("MISSED", "Không có người trả lời.");
    }, OUTGOING_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [callId, setTerminalStatus, socket, status]);

  useEffect(() => {
    if (!TERMINAL_STATUSES.includes(status)) return;
    const timeout = setTimeout(() => room.disconnect(), 1_200);
    return () => clearTimeout(timeout);
  }, [room, status]);

  useEffect(() => {
    if (status !== "CONNECTED" || !socket) return;
    const sendHeartbeat = () => socket.emit("call_heartbeat", { callId });
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 25_000);
    return () => clearInterval(interval);
  }, [callId, socket, status]);

  const remoteVideoTrack = tracks.find(
    (item) =>
      item.source === Track.Source.Camera &&
      item.participant.identity !== room.localParticipant.identity,
  );
  const localVideoTrack = tracks.find(
    (item) =>
      item.source === Track.Source.Camera &&
      item.participant.identity === room.localParticipant.identity,
  );
  const isVideoCall = session?.callType === "VIDEO";
  const isGroupCall = session?.callMode === "GROUP";
  const isTerminal = TERMINAL_STATUSES.includes(status);

  const handleDisconnect = () => {
    if (didSignalEndRef.current) return;
    didSignalEndRef.current = true;
    socket?.emit(
      status === "OUTGOING_RINGING"
        ? "call_cancel"
        : session?.callMode === "GROUP"
          ? "call_leave"
          : "call_end",
      { callId },
    );
    setTerminalStatus("ENDED");
    room.disconnect();
  };

  const handleFlipCamera = async () => {
    const nextFacingMode = facingMode === "user" ? "environment" : "user";
    await localParticipant.setCameraEnabled(false);
    await localParticipant.setCameraEnabled(true, {
      facingMode: nextFacingMode,
    });
    setFacingMode(nextFacingMode);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#101827]" edges={["top", "bottom"]}>
      <CallStage
        displayName={
          session?.displayName || session?.callerName || "Người thân"
        }
        avatarUrl={session?.displayAvatarUrl || session?.callerAvatarUrl}
        status={status}
        duration={duration}
        errorMessage={errorMessage}
        isReconnecting={connectionState === "reconnecting"}
        remoteVideo={
          isGroupCall ? (
            <GroupCallGrid isVideoCall={isVideoCall} />
          ) : remoteVideoTrack && isVideoCall ? (
            <VideoTrack
              trackRef={remoteVideoTrack}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
              }}
              objectFit="cover"
            />
          ) : undefined
        }
        localVideo={
          !isGroupCall && localVideoTrack && isVideoCall ? (
            <VideoTrack
              trackRef={localVideoTrack}
              style={{
                position: "absolute",
                right: 18,
                top: 18,
                width: 112,
                height: 160,
                borderRadius: 20,
              }}
              objectFit="cover"
            />
          ) : undefined
        }
        controls={
          <CallControls
            microphoneEnabled={localParticipant.isMicrophoneEnabled}
            cameraEnabled={localParticipant.isCameraEnabled}
            isVideoCall={isVideoCall}
            disabled={isTerminal || isDeviceActionPending}
            onToggleMicrophone={() =>
              runDeviceAction(
                () =>
                  localParticipant.setMicrophoneEnabled(
                    !localParticipant.isMicrophoneEnabled,
                  ),
                "Không thể thay đổi trạng thái micrô.",
              )
            }
            onToggleCamera={() =>
              runDeviceAction(
                () =>
                  localParticipant.setCameraEnabled(
                    !localParticipant.isCameraEnabled,
                  ),
                "Không thể thay đổi trạng thái camera.",
              )
            }
            onFlipCamera={() =>
              runDeviceAction(
                handleFlipCamera,
                "Không thể chuyển camera trước hoặc sau.",
              )
            }
            onDisconnect={handleDisconnect}
          />
        }
      />
    </SafeAreaView>
  );
};
