import { useTranslation } from "../../i18n/useTranslation";
import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { SpeechButton } from "./SpeechButton";

interface ConfirmBottomSheetProps {
  visible: boolean;
  title: string;
  message: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  confirmOnly?: boolean;
  readMessageAloud?: boolean;
}

export function ConfirmBottomSheet({
  visible,
  title,
  message,
  onCancel,
  onConfirm,
  confirmLabel,
  cancelLabel,
  busy = false,
  confirmOnly = false,
  readMessageAloud = false,
}: ConfirmBottomSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityLabel={t("ui.closeConfirm")}
          accessibilityRole="button"
          disabled={busy}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 16, 32) },
          ]}
          accessibilityViewIsModal
        >
          <Text style={styles.title}>{title}</Text>
          {visible &&
          readMessageAloud &&
          typeof message === "string" &&
          message.trim() ? (
            <View style={styles.messageRow}>
              <ScrollView style={styles.messageScroll}>
                <Text style={[styles.message, styles.spokenMessage]}>
                  {message}
                </Text>
              </ScrollView>
              <SpeechButton text={message} stopOnClose />
            </View>
          ) : (
            <Text style={styles.message}>{message}</Text>
          )}
          <View style={styles.actions}>
            {!confirmOnly && (
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={onCancel}
                disabled={busy}
                accessibilityRole="button"
              >
                <Text style={styles.cancelText}>
                  {cancelLabel ?? t("common.cancel")}
                </Text>
              </Pressable>
            )}
            <Pressable
              style={[styles.button, styles.confirmButton]}
              onPress={onConfirm}
              disabled={busy}
              accessibilityRole="button"
            >
              <Text style={styles.confirmText}>
                {confirmLabel ?? t("common.ok")}
              </Text>
            </Pressable>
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
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  sheet: {
    backgroundColor: Colors.parent.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 28,
    paddingHorizontal: 24,
  },
  title: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
    marginBottom: 12,
  },
  message: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 28,
  },
  actions: { flexDirection: "row", gap: 12 },
  messageRow: { flexDirection: "row", alignItems: "center", marginBottom: 28 },
  messageScroll: { flex: 1, maxHeight: 160 },
  spokenMessage: { marginBottom: 0 },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: { backgroundColor: Colors.parent.border },
  confirmButton: { backgroundColor: Colors.parent.primary },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.text,
    fontWeight: "600",
  },
  confirmText: { ...Typography.bodyLarge, color: "#FFFFFF", fontWeight: "700" },
});
