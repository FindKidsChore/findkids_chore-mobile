import { Ionicons } from "@expo/vector-icons";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useTranslation } from "../../i18n/useTranslation";
import { SpeechButton } from "../ui/SpeechButton";

interface ProofFeedbackSheetProps {
  visible: boolean;
  taskTitle: string;
  feedback: string;
  remainingAttempts: number;
  readMessageAloud: boolean;
  canChooseFromLibrary: boolean;
  onRetake: () => void;
  onClose: () => void;
}

/** A gentle retry result; verdicts and attempt counts remain server-owned. */
export function ProofFeedbackSheet({
  visible,
  taskTitle,
  feedback,
  remainingAttempts,
  readMessageAloud,
  canChooseFromLibrary,
  onRetake,
  onClose,
}: ProofFeedbackSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
        />
        <View
          style={[styles.sheet, { maxHeight: height - insets.top - 20 }]}
          accessibilityViewIsModal
        >
          <View style={styles.handle} />
          <TouchableOpacity
            style={styles.close}
            activeOpacity={0.7}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          >
            <Ionicons name="close" size={22} color={Colors.parent.textMuted} />
          </TouchableOpacity>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator
          >
            <View
              style={styles.illustration}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Ionicons
                name="sparkles"
                size={18}
                color="#D97706"
                style={styles.sparkleLeft}
              />
              <View style={styles.starCircle}>
                <Ionicons name="star" size={62} color={Colors.light.primary} />
                <View style={styles.face}>
                  <View style={styles.eyes}>
                    <View style={styles.eye} />
                    <View style={styles.eye} />
                  </View>
                  <View style={styles.smile} />
                </View>
              </View>
              <Ionicons
                name="sparkles"
                size={14}
                color="#84A52C"
                style={styles.sparkleRight}
              />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {t("chores.feedbackTitle")}
            </Text>
            <Text style={styles.subtitle}>{t("chores.feedbackSubtitle")}</Text>

            {!!taskTitle && (
              <View style={styles.task}>
                <Ionicons name="clipboard-outline" size={15} color="#637747" />
                <Text style={styles.taskTitle}>{taskTitle}</Text>
              </View>
            )}

            <View style={styles.feedbackCard}>
              <View style={styles.feedbackHeading}>
                <View style={styles.feedbackLabel}>
                  <Ionicons name="bulb-outline" size={20} color="#A45D13" />
                  <Text style={styles.feedbackLabelText}>
                    {t("chores.feedbackTip")}
                  </Text>
                </View>
                {visible && readMessageAloud && (
                  <SpeechButton
                    text={feedback}
                    label={t("chores.feedbackListen")}
                    stopOnClose
                  />
                )}
              </View>
              <Text style={styles.feedbackText}>{feedback}</Text>
            </View>

            <View style={styles.attempts}>
              <Ionicons
                name="refresh-circle-outline"
                size={20}
                color="#637747"
              />
              <Text style={styles.attemptsText}>
                {t("chores.aiRemaining", { count: remainingAttempts })}
              </Text>
            </View>
          </ScrollView>

          <View
            style={[
              styles.actions,
              { paddingBottom: Math.max(insets.bottom + 8, 20) },
            ]}
          >
            <TouchableOpacity
              style={styles.retake}
              activeOpacity={0.7}
              onPress={onRetake}
              accessibilityRole="button"
            >
              <Ionicons
                name={
                  canChooseFromLibrary ? "images-outline" : "camera-outline"
                }
                size={23}
                color="#FFFFFF"
              />
              <Text style={styles.retakeText}>
                {t(
                  canChooseFromLibrary
                    ? "chores.changeProofPhoto"
                    : "chores.retakePhoto",
                )}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.later}
              activeOpacity={0.7}
              onPress={onClose}
              accessibilityRole="button"
            >
              <Text style={styles.laterText}>{t("chores.later")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.48)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 10,
    flexShrink: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginBottom: 10,
  },
  close: {
    position: "absolute",
    top: 18,
    right: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  body: { flexShrink: 1 },
  bodyContent: { paddingHorizontal: 24, paddingTop: 8 },
  illustration: {
    width: 150,
    height: 94,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  starCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#FFF7D6",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
  },
  sparkleLeft: { position: "absolute", left: 9, top: 18 },
  sparkleRight: { position: "absolute", right: 9, bottom: 17 },
  face: { position: "absolute", top: 41, alignItems: "center" },
  eyes: { flexDirection: "row", gap: 10 },
  eye: { width: 4, height: 5, borderRadius: 2, backgroundColor: "#784915" },
  smile: {
    width: 11,
    height: 7,
    borderBottomWidth: 2,
    borderColor: "#784915",
    borderRadius: 6,
    marginTop: 1,
  },
  title: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
    fontSize: 23,
    lineHeight: 30,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    textAlign: "center",
    marginTop: 6,
  },
  task: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: "#F2F6EA",
    borderRadius: 12,
    marginTop: 14,
    maxWidth: "100%",
  },
  taskTitle: { ...Typography.bodySmall, color: "#53663C", flexShrink: 1 },
  feedbackCard: {
    marginTop: 20,
    backgroundColor: "#FFFAED",
    borderWidth: 1,
    borderColor: "#F5EACB",
    borderRadius: 20,
    padding: 16,
  },
  feedbackHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
    flexWrap: "wrap",
  },
  feedbackLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  feedbackLabelText: {
    ...Typography.bodySmall,
    color: "#925B21",
    fontWeight: "700",
  },
  feedbackText: { ...Typography.bodyMedium, color: "#594D3B", lineHeight: 25 },
  attempts: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  attemptsText: { ...Typography.bodySmall, color: "#637747", flexShrink: 1 },
  actions: { paddingHorizontal: 24, paddingTop: 4, gap: 2 },
  retake: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: Colors.parent.primary,
  },
  retakeText: {
    ...Typography.button,
    color: "#FFFFFF",
    flexShrink: 1,
    textAlign: "center",
  },
  later: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  laterText: {
    ...Typography.bodyMedium,
    fontWeight: "600",
    color: Colors.parent.textMuted,
  },
});
