import { useTranslation } from "../../i18n/useTranslation";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";

export type RecurringChoreScope = "SINGLE" | "ALL_FOLLOWING" | "ALL";

interface RecurringChoreScopeSheetProps {
  visible: boolean;
  action: "update" | "delete";
  dateLabel: string;
  busy?: boolean;
  onSelect: (scope: RecurringChoreScope) => void;
  onCancel: () => void;
}

export function RecurringChoreScopeSheet({
  visible,
  action,
  dateLabel,
  busy = false,
  onSelect,
  onCancel,
}: RecurringChoreScopeSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const verb = action === "delete" ? "xóa" : "sửa";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={t("chores.closeScope")}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 16, 32) },
          ]}
          accessibilityViewIsModal
        >
          <Text style={styles.title}>Bạn muốn {verb} những ngày nào?</Text>
          <Text style={styles.message}>{t("chores.scopeDate")}{" "}{dateLabel}</Text>
          <Pressable
            style={styles.choice}
            onPress={() => onSelect("SINGLE")}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={styles.choiceText}>{t("chores.scopeSingle")}</Text>
          </Pressable>
          <Pressable
            style={styles.choice}
            onPress={() => onSelect("ALL_FOLLOWING")}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={styles.choiceText}>{t("chores.scopeFuture")}</Text>
          </Pressable>
          <Pressable
            style={styles.choice}
            onPress={() => onSelect("ALL")}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={styles.choiceText}>{t("chores.scopeAll")}</Text>
          </Pressable>
          <Text style={styles.hint}>
            {t("chores.scopeHelp")}
          </Text>
          <Pressable
            style={styles.cancel}
            onPress={onCancel}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>{t("common.cancel")}</Text>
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
  },
  title: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
  },
  message: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  choice: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: Colors.parent.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  choiceText: {
    ...Typography.bodyLarge,
    color: Colors.parent.text,
    fontWeight: "600",
  },
  cancel: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  hint: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    marginBottom: 4,
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.textMuted,
  },
});
