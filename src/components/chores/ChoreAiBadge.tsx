import {
  View,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../i18n/useTranslation";

export function ChoreAiBadge({
  approved = false,
  style,
}: {
  approved?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTranslation();
  return (
    <View
      style={[styles.badge, style]}
      accessible
      accessibilityLabel={t(approved ? "chores.aiApproved" : "chores.useAi")}
    >
      <Ionicons name="sparkles" size={12} color="#8B5CF6" />
      <Text style={styles.text}>
        {approved ? t("chores.aiApproved") : "AI"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 6,
    paddingVertical: 2,
    minHeight: 20,
    borderRadius: 8,
    gap: 3,
  },
  text: {
    fontSize: 10,
    fontWeight: "700",
    color: "#8B5CF6",
  },
});
