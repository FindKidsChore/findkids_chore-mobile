import { Platform } from "react-native";
import {
  AndroidAudioTypePresets,
  AudioSession,
  setupIOSAudioManagement,
} from "@livekit/react-native";

const preferredOutputs = [
  "bluetooth",
  "headset",
  "earpiece",
  "speaker",
] as const;

// AudioSession is global. Finish an old call's teardown before starting a new one.
let audioQueue: Promise<unknown> = Promise.resolve();
function enqueue<T>(action: () => Promise<T>): Promise<T> {
  const result = audioQueue.then(action);
  audioQueue = result.catch(() => undefined);
  return result;
}

export function createCallAudioSession() {
  let stopped = false;
  let stopPromise: Promise<void> | undefined;
  let cleanupIOS = () => {};

  const ready = enqueue(async () => {
    if (stopped) return undefined;
    // Configure before LiveKitRoom mounts/publishes its microphone.
    if (Platform.OS === "ios") cleanupIOS = setupIOSAudioManagement(false);
    await AudioSession.configureAudio({
      android: {
        preferredOutputList: [...preferredOutputs],
        audioTypeOptions: AndroidAudioTypePresets.communication,
      },
      ios: { defaultOutput: "earpiece" },
    });
    if (stopped) return undefined;
    await AudioSession.startAudioSession();

    // Android starts its device scanner on the main thread after the bridge returns.
    let outputs = await AudioSession.getAudioOutputs();
    for (
      let attempt = 0;
      !stopped && outputs.length === 0 && attempt < 20;
      attempt++
    ) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      outputs = await AudioSession.getAudioOutputs();
    }
    if (stopped) return undefined;
    if (outputs.length === 0)
      throw new Error("Không tìm thấy đầu ra âm thanh.");
    return {
      speakerEnabled:
        Platform.OS === "android" &&
        preferredOutputs.find((output) => outputs.includes(output)) ===
          "speaker",
    };
  });

  return {
    ready,
    selectSpeaker: (enabled: boolean) =>
      enqueue(async () => {
        if (stopped) throw new Error("Phiên âm thanh đã đóng.");
        const outputs = await AudioSession.getAudioOutputs();
        const output =
          Platform.OS === "ios"
            ? enabled
              ? "force_speaker"
              : "default"
            : enabled
              ? "speaker"
              : preferredOutputs.find(
                  (candidate) =>
                    candidate !== "speaker" && outputs.includes(candidate),
                );
        if (!output || !outputs.includes(output)) {
          throw new Error("Đầu ra âm thanh không khả dụng.");
        }
        if (stopped) throw new Error("Phiên âm thanh đã đóng.");
        await AudioSession.selectAudioOutput(output);
      }),
    stop: () => {
      stopped = true;
      stopPromise ??= enqueue(async () => {
        try {
          await AudioSession.stopAudioSession();
        } finally {
          cleanupIOS();
        }
      });
      return stopPromise;
    },
  };
}

export type CallAudioSession = ReturnType<typeof createCallAudioSession>;
