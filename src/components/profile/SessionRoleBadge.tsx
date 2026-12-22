import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useTranslation";

export function SessionRoleBadge() {
  const role = useAuthStore((state) => state.role);
  const { t } = useTranslation();
  if (role !== "PARENT" && role !== "KID") return null;

  return (
    <View style={styles.badge}>
      <Ionicons
        name={role === "PARENT" ? "people-outline" : "happy-outline"}
        size={12}
        color="#3F6212"
      />
      <Text style={styles.label} numberOfLines={2}>
        {t(role === "PARENT" ? "header.forParent" : "header.forKid")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#F0F9E8",
  },
  label: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "600",
    color: "#3F6212",
  },
});
