import { useEffect, useRef } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { useTranslation } from "../../i18n/useTranslation";

let activeFeedback: { owner: symbol } | undefined;

export function SpeechButton({
  text,
  stopOnClose = false,
  accessibilityLabel,
  label,
}: {
  text: string;
  stopOnClose?: boolean;
  accessibilityLabel?: string;
  label?: string;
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
    if (!text.trim()) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
      () => {},
    );
    const request = { owner };
    activeFeedback = request;
    const clear = () => {
      if (activeFeedback === request) activeFeedback = undefined;
    };
    const reportError = () => {
      if (activeFeedback !== request) return;
      clear();
      Alert.alert(
        language === "vi" ? "Chưa thể đọc thành tiếng" : "Unable to read aloud",
        language === "vi"
          ? "Hãy chọn bộ đọc có hỗ trợ tiếng Việt và tải giọng tiếng Việt trong cài đặt Chuyển văn bản thành giọng nói. Sau khi đổi bộ đọc, đóng và mở lại ứng dụng."
          : "Choose an engine with an English voice in text-to-speech settings. After changing the engine, close and reopen the app.",
        [
          { text: language === "vi" ? "Đóng" : "Close", style: "cancel" },
          ...(Platform.OS === "android"
            ? [
                {
                  text:
                    language === "vi"
                      ? "Mở cài đặt giọng đọc"
                      : "Open speech settings",
                  onPress: () => {
                    void Linking.sendIntent(
                      "com.android.settings.TTS_SETTINGS",
                    ).catch(() => {
                      Alert.alert(
                        language === "vi"
                          ? "Mở cài đặt điện thoại"
                          : "Open phone settings",
                        language === "vi"
                          ? "Tìm mục Chuyển văn bản thành giọng nói để chọn giọng đọc."
                          : "Find Text-to-speech to choose a voice.",
                      );
                    });
                  },
                },
              ]
            : []),
        ],
      );
    };
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      if (activeFeedback !== request) return;
      const voice = voices.find(
        (voice) => voice.language.toLowerCase().split(/[-_]/)[0] === language,
      );
      if (!voice) {
        reportError();
        return;
      }
      await Speech.stop();
      if (activeFeedback !== request) return;
      Speech.speak(text, {
        language,
        ...(voice && { voice: voice.identifier }),
        volume: 1,
        onDone: clear,
        onStopped: clear,
        onError: reportError,
      });
    } catch {
      reportError();
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        stopOnClose && styles.feedbackButton,
        !!label && styles.labeledButton,
      ]}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        t(stopOnClose ? "chores.listenAiFeedback" : "chores.listenTask")
      }
      onPress={speak}
    >
      <Ionicons name="volume-high" size={28} color="#F97316" />
      {!!label && <Text style={styles.label}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { paddingLeft: 12, justifyContent: "center", alignItems: "center" },
  feedbackButton: { minWidth: 44, minHeight: 44 },
  labeledButton: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: { color: "#92400E", fontSize: 14, fontWeight: "600", flexShrink: 1 },
});
