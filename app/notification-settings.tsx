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
import { useNotificationsControllerUpdatePushPreferences } from "../src/api/push-preferences/push-preferences";
import { Colors } from "../src/constants/Colors";
import { usePushPreferences } from "../src/hooks/use-push-preferences";
import { useTranslation } from "../src/i18n/useTranslation";
import { APP_ROLES, useAuthStore } from "../src/store/useAuthStore";
import { nativeIncomingCall } from "../src/services/nativeIncomingCall";

const palette = Colors.parent;
const choices = [true, false] as const;

export default function NotificationSettings() {
  const router = useRouter();
  const client = useQueryClient();
  const { t } = useTranslation();
  const role = useAuthStore((state) => state.role);
  const preferences = usePushPreferences();
  const update = useNotificationsControllerUpdatePushPreferences();
  const saving = useRef(false);
  const [pending, setPending] = useState<boolean | null>(null);
  const [saveError, setSaveError] = useState(false);

  if (role !== APP_ROLES.PARENT) {
    return <Redirect href={role === APP_ROLES.KID ? "/(kid)/chores" : "/"} />;
  }

  async function save(enabled: boolean) {
    if (
      saving.current ||
      !preferences.data ||
      enabled === preferences.data.enabled
    )
      return;
    saving.current = true;
    setPending(enabled);
    setSaveError(false);
    try {
      const result = await update.mutateAsync({ data: { enabled } });
      await client.cancelQueries({
        queryKey: preferences.queryKey,
        exact: true,
      });
      client.setQueryData(preferences.queryKey, result);
    } catch {
      setSaveError(true);
    } finally {
      setPending(null);
      saving.current = false;
    }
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
          {t("settings.notifications")}
        </Text>
      </View>
      {preferences.data ? (
        <View style={styles.card} accessibilityRole="radiogroup">
          {choices.map((enabled) => {
            const checked = preferences.data?.enabled === enabled;
            return (
              <Pressable
                key={String(enabled)}
                style={[styles.row, !enabled && styles.divider]}
                accessibilityRole="radio"
                accessibilityState={{
                  checked,
                  disabled: pending !== null,
                  busy: pending === enabled,
                }}
                disabled={pending !== null}
                onPress={() => void save(enabled)}
              >
                <Text style={styles.label}>
                  {t(enabled ? "settings.on" : "settings.off")}
                </Text>
                {pending === enabled && (
                  <ActivityIndicator color={palette.primary} />
                )}
                {checked && (
                  <Ionicons name="checkmark" size={24} color={palette.text} />
                )}
              </Pressable>
            );
          })}
        </View>
      ) : preferences.isPending ? (
        <ActivityIndicator
          color={palette.primary}
          accessibilityLabel={t("common.loading")}
        />
      ) : (
        <Pressable
          style={styles.row}
          accessibilityRole="button"
          onPress={() => void preferences.refetch()}
        >
          <Text style={styles.label}>
            {t("settings.notificationsLoadError")}
          </Text>
          <Text style={styles.label}>{t("common.retry")}</Text>
        </Pressable>
      )}
      {saveError && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {t("settings.notificationsSaveError")}
        </Text>
      )}
      {nativeIncomingCall && (
        <Pressable
          style={[styles.card, styles.row, { marginTop: 20 }]}
          accessibilityRole="button"
          onPress={() =>
            void nativeIncomingCall?.openSettings().catch(() => {})
          }
        >
          <Text style={styles.label}>{t("call.lockScreenPermission")}</Text>
          <Ionicons name="open-outline" size={22} color={palette.text} />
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
  title: { flex: 1, color: palette.text, fontWeight: "800", fontSize: 24 },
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
  error: { color: palette.danger, padding: 16 },
});
