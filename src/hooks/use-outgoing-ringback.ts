import { useEffect } from "react";
import { createAudioPlayer } from "expo-audio";

import { useCallStore } from "../store/useCallStore";

const ringback = require("../../assets/sounds/outgoing-ringback.wav");

/** Mount in CallRoom so the loading fallback never plays ringback. */
export function useOutgoingRingback() {
  const status = useCallStore((state) => state.status);
  const callId = useCallStore((state) => state.session?.callId);

  useEffect(() => {
    if (status !== "OUTGOING_RINGING" || !callId) return;

    let player: ReturnType<typeof createAudioPlayer> | undefined;
    try {
      player = createAudioPlayer(ringback, { keepAudioSessionActive: true });
      player.loop = true;
      player.volume = 0.6;
      player.play();
    } catch {
      player?.remove();
      console.warn("Không thể phát âm báo cuộc gọi đi.");
      return;
    }

    return () => {
      player.pause();
      player.remove();
    };
  }, [callId, status]);
}
