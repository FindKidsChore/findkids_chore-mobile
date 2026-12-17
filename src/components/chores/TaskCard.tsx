import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";

export interface TaskCardProps {
  title: string;
  assignee: string;
  points: number;
  status: "pending" | "approved" | "rejected" | "doing";
  onPress?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
}

export function TaskCard({
  title,
  assignee,
  points,
  status,
  onPress,
  onApprove,
  onReject,
}: TaskCardProps) {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      haptic={false}
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.assignee}>{assignee}</Text>
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={14} color={Colors.parent.warning} />
            <Text style={styles.pointsText}>+{points}</Text>
          </View>
        </View>
        <Text style={styles.title}>{title}</Text>

        {status === "pending" && onApprove && onReject && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={onReject}
            >
              <Ionicons name="close" size={20} color={Colors.parent.danger} />
              <Text style={styles.rejectText}>{t("chores.redo")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={onApprove}
            >
              <Ionicons name="checkmark" size={20} color={Colors.parent.card} />
              <Text style={styles.approveText}>{t("chores.approve")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.parent.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.parent.border,
  },
  content: {
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  assignee: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    fontWeight: "500",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7", // Light Amber
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  pointsText: {
    ...Typography.bodySmall,
    color: Colors.parent.warning,
    fontWeight: "bold",
  },
  title: {
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  rejectBtn: {
    backgroundColor: "#FEE2E2", // Light Red
  },
  approveBtn: {
    backgroundColor: Colors.parent.success,
  },
  rejectText: {
    ...Typography.bodyMedium,
    color: Colors.parent.danger,
    fontWeight: "bold",
  },
  approveText: {
    ...Typography.bodyMedium,
    color: Colors.parent.card,
    fontWeight: "bold",
  },
});
