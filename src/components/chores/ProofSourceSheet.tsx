import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useTranslation } from "../../i18n/useTranslation";

interface ProofSourceSheetProps {
  visible: boolean;
  onCamera: () => void;
  onLibrary: () => void;
  onClose: () => void;
}

export function ProofSourceSheet({
  visible,
  onCamera,
  onLibrary,
  onClose,
}: ProofSourceSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 16, 32) },
          ]}
          accessibilityViewIsModal
        >
          <Text style={styles.title}>{t("chores.chooseProofSource")}</Text>
          <Text style={styles.hint}>{t("chores.chooseProofSourceHint")}</Text>
          <Pressable
            style={styles.option}
            onPress={onCamera}
            accessibilityRole="button"
          >
            <Ionicons
              name="camera-outline"
              size={24}
              color={Colors.parent.primary}
            />
            <Text style={styles.optionText}>{t("chores.captureNow")}</Text>
          </Pressable>
          <Pressable
            style={styles.option}
            onPress={onLibrary}
            accessibilityRole="button"
          >
            <Ionicons
              name="images-outline"
              size={24}
              color={Colors.parent.primary}
            />
            <Text style={styles.optionText}>
              {t("chores.chooseFromLibrary")}
            </Text>
          </Pressable>
          <Pressable
            style={styles.cancel}
            onPress={onClose}
            accessibilityRole="button"
          >
            <Text style={styles.optionText}>{t("common.cancel")}</Text>
          </Pressable>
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
    gap: 12,
  },
  title: { ...Typography.h2, color: Colors.parent.text, textAlign: "center" },
  hint: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    marginBottom: 8,
  },
  option: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
  },
  optionText: {
    ...Typography.bodyLarge,
    color: Colors.parent.text,
    fontWeight: "600",
  },
  cancel: { minHeight: 48, alignItems: "center", justifyContent: "center" },
});
