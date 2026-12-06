import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { Redirect, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  authControllerUpdateLanguage,
  getAuthControllerGetMeQueryKey,
} from "../src/api/language/language";
import type { AuthUserDto } from "../src/api/language/schemas";
import { Colors } from "../src/constants/Colors";
import { rememberLanguage, type Language } from "../src/i18n/locale";
import { LANGUAGE_LABELS, useTranslation } from "../src/i18n/useTranslation";
import { APP_ROLES, useAuthStore } from "../src/store/useAuthStore";

const palette = Colors.parent;
const languages = ["vi", "en"] as const;

export default function LanguageSettings() {
  const router = useRouter();
  const client = useQueryClient();
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  const { language, t } = useTranslation();
  const [pending, setPending] = useState<Language | null>(null);
  const [failed, setFailed] = useState<Language | null>(null);
  const saving = useRef(false);

  async function save(next: Language) {
    if (!userId || next === language || saving.current) return;
    saving.current = true;
    setPending(next);
    setFailed(null);
    const key = getAuthControllerGetMeQueryKey();
    try {
      const result = await authControllerUpdateLanguage({ language: next });
      if (useAuthStore.getState().userId !== userId) return;
      await client.cancelQueries({ queryKey: key, exact: true });
      rememberLanguage(userId, result.language);
      client.setQueryData<AuthUserDto>(key, (profile) =>
        profile?.id === userId
          ? { ...profile, language: result.language }
          : profile,
      );
    } catch {
      setFailed(next);
    } finally {
      saving.current = false;
      setPending(null);
    }
  }

  if (role !== APP_ROLES.PARENT) {
    return <Redirect href={role === APP_ROLES.KID ? "/(kid)/chores" : "/"} />;
  }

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
          {t("settings.language")}
        </Text>
      </View>
      <View style={styles.card} accessibilityRole="radiogroup">
        {languages.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityState={{
              checked: language === value,
              disabled: !userId || pending !== null,
              busy: pending === value,
            }}
            disabled={!userId || pending !== null}
            style={[styles.row, value === "en" && styles.divider]}
            onPress={() => void save(value)}
          >
            <Text style={styles.label}>{LANGUAGE_LABELS[value]}</Text>
            {pending === value && <ActivityIndicator color={palette.primary} />}
            {language === value && (
              <Ionicons name="checkmark" size={24} color={palette.text} />
            )}
          </Pressable>
        ))}
      </View>
      {failed && (
        <Pressable
          style={styles.retry}
          accessibilityRole="button"
          onPress={() => void save(failed)}
        >
          <Text accessibilityLiveRegion="polite" style={styles.label}>
            {t("settings.languageSaveError")}
          </Text>
        </Pressable>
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
  title: { color: palette.text, fontWeight: "800", fontSize: 24 },
  card: { backgroundColor: palette.card, borderRadius: 18, overflow: "hidden" },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  label: { flex: 1, color: palette.text, fontSize: 17 },
  retry: { minHeight: 48, justifyContent: "center", padding: 16 },
});
