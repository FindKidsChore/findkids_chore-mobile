import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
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

interface ParentReviewNoticeSheetProps {
  visible: boolean;
  details: string;
  readMessageAloud: boolean;
  onClose: () => void;
}

export function ParentReviewNoticeSheet({
  visible,
  ...contentProps
}: ParentReviewNoticeSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={contentProps.onClose}
    >
      {visible && <NoticeContent {...contentProps} />}
    </Modal>
  );
}

function NoticeContent({
  details,
  readMessageAloud,
  onClose,
}: Omit<ParentReviewNoticeSheetProps, "visible">) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [expanded, setExpanded] = useState(false);

  return (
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
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
        >
          <Ionicons name="close" size={22} color={Colors.parent.textMuted} />
        </TouchableOpacity>
        <ScrollView style={styles.body} contentContainerStyle={styles.content}>
          <View
            style={styles.illustration}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <View style={styles.halo}>
              <View style={styles.letter}>
                <Ionicons name="image-outline" size={27} color="#8B5CF6" />
                <View style={styles.letterLine} />
              </View>
              <Ionicons
                name="mail"
                size={78}
                color="#9E80DE"
                style={styles.envelope}
              />
              <View style={styles.heart}>
                <Ionicons name="heart" size={18} color="#D26688" />
              </View>
            </View>
            <Ionicons
              name="sparkles"
              size={20}
              color="#D9A32F"
              style={styles.sparkles}
            />
            <View style={styles.sentBadge}>
              <Ionicons name="checkmark" size={21} color="#5B841A" />
            </View>
          </View>

          <Text style={styles.title} accessibilityRole="header">
            {t("chores.parentNoticeTitle")}
          </Text>
          <Text style={styles.description}>
            {t("chores.parentNoticeDescription")}
          </Text>

          <View style={styles.statusCard}>
            <View style={styles.statusIcon}>
              <Ionicons name="hourglass-outline" size={22} color="#7957B1" />
            </View>
            <View style={styles.statusCopy}>
              <Text style={styles.statusTitle}>
                {t("chores.waitingApproval")}
              </Text>
              <Text style={styles.statusHint}>
                {t("chores.parentNoticeNext")}
              </Text>
            </View>
          </View>

          {(readMessageAloud || !!details.trim()) && (
            <View style={styles.helpRow}>
              {!!details.trim() && (
                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() => setExpanded((value) => !value)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={18}
                    color={Colors.parent.textMuted}
                  />
                  <Text style={styles.detailsLabel}>
                    {t(
                      expanded
                        ? "chores.parentNoticeLess"
                        : "chores.parentNoticeDetails",
                    )}
                  </Text>
                  <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={15}
                    color={Colors.parent.textMuted}
                  />
                </TouchableOpacity>
              )}
              {readMessageAloud && (
                <SpeechButton
                  text={`${t("chores.parentNoticeTitle")} ${t("chores.parentNoticeDescription")} ${t("chores.parentNoticeNext")}`}
                  label={t("chores.feedbackListen")}
                  accessibilityLabel={t("chores.parentNoticeListen")}
                  stopOnClose
                />
              )}
            </View>
          )}
          {expanded && <Text style={styles.details}>{details}</Text>}
        </ScrollView>

        <View
          style={[
            styles.actions,
            { paddingBottom: Math.max(insets.bottom + 16, 28) },
          ]}
        >
          <TouchableOpacity
            style={styles.button}
            onPress={onClose}
            activeOpacity={0.75}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {t("chores.parentNoticeGotIt")}
            </Text>
            <Ionicons name="arrow-forward" size={21} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  body: { flexShrink: 1 },
  content: { paddingHorizontal: 24, paddingTop: 12 },
  illustration: {
    width: 158,
    height: 124,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  halo: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: "#F2ECFB",
    alignItems: "center",
    justifyContent: "center",
  },
  letter: {
    position: "absolute",
    top: 14,
    width: 56,
    height: 64,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#DCD0F2",
    alignItems: "center",
    paddingTop: 5,
    transform: [{ rotate: "-9deg" }],
  },
  letterLine: {
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#DDD0F3",
    marginTop: 4,
  },
  envelope: { position: "absolute", bottom: 5 },
  heart: {
    position: "absolute",
    right: 2,
    top: 6,
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: "#FCEAF0",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "12deg" }],
  },
  sparkles: { position: "absolute", left: 2, top: 24 },
  sentBadge: {
    position: "absolute",
    right: 10,
    bottom: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EDF5DF",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
    fontSize: 24,
    lineHeight: 32,
  },
  description: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 8,
    paddingHorizontal: 8,
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F6F2FC",
    padding: 16,
    borderRadius: 18,
    marginTop: 24,
  },
  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EAE1F7",
    alignItems: "center",
    justifyContent: "center",
  },
  statusCopy: { flex: 1, gap: 4 },
  statusTitle: {
    ...Typography.bodyMedium,
    color: "#674599",
    fontWeight: "700",
  },
  statusHint: { ...Typography.bodySmall, color: "#7A6A91", fontWeight: "400" },
  helpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 8,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 48,
    paddingVertical: 8,
    paddingRight: 8,
  },
  detailsLabel: { ...Typography.bodySmall, color: Colors.parent.textMuted },
  details: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    fontWeight: "400",
    lineHeight: 22,
    paddingBottom: 12,
  },
  actions: { paddingHorizontal: 24, paddingTop: 8 },
  button: {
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
  buttonText: {
    ...Typography.button,
    color: "#FFFFFF",
    flexShrink: 1,
    textAlign: "center",
  },
});
