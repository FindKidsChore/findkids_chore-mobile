import { Ionicons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../src/constants/Colors";
import { useTranslation } from "../src/i18n/useTranslation";
import { APP_ROLES, useAuthStore } from "../src/store/useAuthStore";
import {
  saveWeekStart,
  useWeekStart,
  type WeekStart,
} from "../src/store/weekStartPreferences";

const palette = Colors.parent;
const days = [0, 1] as const;

export default function WeekStartSettings() {
  const router = useRouter();
  const { t } = useTranslation();
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  const weekStart = useWeekStart();
  const [saveError, setSaveError] = useState(false);

  if (!userId || role !== APP_ROLES.PARENT) {
    return <Redirect href={role === APP_ROLES.KID ? "/(kid)/chores" : "/"} />;
  }

  const select = (day: WeekStart) => {
    setSaveError(false);
    if (day === weekStart) return;
    try {
      saveWeekStart(userId, day);
    } catch {
      setSaveError(true);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          {t("settings.weekStart")}
        </Text>
      </View>
      <View style={styles.card} accessibilityRole="radiogroup">
        {days.map((day) => (
          <Pressable
            key={day}
            style={[styles.row, day === 1 && styles.divider]}
            accessibilityRole="radio"
            accessibilityState={{ checked: weekStart === day }}
            onPress={() => select(day)}
          >
            <Text style={styles.label}>
              {t(day === 0 ? "settings.sunday" : "settings.monday")}
            </Text>
            {weekStart === day && (
              <Ionicons name="checkmark" size={24} color={palette.text} />
            )}
          </Pressable>
        ))}
      </View>
      {saveError && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {t("settings.weekStartSaveError")}
        </Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
  },
  back: {
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, color: palette.text, fontWeight: "800", fontSize: 24 },
  card: { backgroundColor: palette.card, borderRadius: 18, overflow: "hidden" },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  label: { flex: 1, color: palette.text, fontSize: 17 },
  error: { color: palette.danger, padding: 16 },
});
