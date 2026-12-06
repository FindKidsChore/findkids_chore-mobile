import { useTranslation } from "../../i18n/useTranslation";
import React from "react";
import { View, Text, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";

interface TrustBadgeProps {
  style?: StyleProp<ViewStyle>;
}

export function TrustBadge({ style }: TrustBadgeProps) {
  const { t } = useTranslation();
  return (
    <View style={[styles.trustBadge, style]}>
      <View style={styles.trustIconBox}>
        <Feather name="shield" size={18} color="#8DC63F" />
      </View>
      <View style={styles.trustCopy}>
        <Text style={styles.trustTitle}>{t("ui.secure")}</Text>
        <Text style={styles.trustDesc}>{t("ui.sync")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  trustBadge: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    paddingVertical: 14,
    gap: 12,
    marginTop: 0,
    marginBottom: 24,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  trustCopy: { flex: 1 },
  trustIconBox: {
    flexShrink: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
  },
  trustTitle: {
    ...Typography.bodyMedium,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 4,
  },
  trustDesc: {
    ...Typography.bodySmall,
    color: "#64748B",
    lineHeight: 20,
  },
});
