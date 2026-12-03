import { useEffect, useRef } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { useTranslation } from "../../i18n/useTranslation";

let activeFeedback: { owner: symbol } | undefined;

export function SpeechButton({
  text,
  stopOnClose = false,
}: {
  text: string;
  stopOnClose?: boolean;
}) {
  const { t, language } = useTranslation();
  const owner = useRef(Symbol()).current;

  useEffect(
    () => () => {
      if (stopOnClose && activeFeedback?.owner === owner) {
        activeFeedback = undefined;
        void Speech.stop().catch(() => {});
      }
    },
    [owner, stopOnClose, text, language],
  );

  const speak = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
      () => {},
    );
    const request = stopOnClose ? { owner } : undefined;
    const clear = () => {
      if (request && activeFeedback === request) activeFeedback = undefined;
    };
    try {
      if (request) {
        activeFeedback = request;
        await Speech.stop();
        if (activeFeedback !== request) return;
      }
      Speech.speak(text, {
        language,
        onDone: clear,
        onStopped: clear,
        onError: clear,
      });
    } catch {
      clear();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, stopOnClose && styles.feedbackButton]}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={t(
        stopOnClose ? "chores.listenAiFeedback" : "chores.listenTask",
      )}
      onPress={speak}
    >
      <Ionicons name="volume-high" size={28} color="#F97316" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { paddingLeft: 12, justifyContent: "center", alignItems: "center" },
  feedbackButton: { minWidth: 44, minHeight: 44 },
});
