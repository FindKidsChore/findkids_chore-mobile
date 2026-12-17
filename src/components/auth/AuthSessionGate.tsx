import { useEffect, type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "../../store/useAuthStore";
import { Colors } from "../../constants/Colors";
import { useTranslation } from "../../i18n/useTranslation";

export function AuthSessionGate({ children }: { children: ReactNode }) {
  const { hasHydrated, storageError, hydrateAuth, retryAuthStorage } =
    useAuthStore();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    void hydrateAuth();
  }, [hydrateAuth]);
  const retry = (
    <Pressable
      style={styles.retry}
      onPress={() => void retryAuthStorage()}
      accessibilityRole="button"
    >
      <Text style={styles.retryText}>{t("common.retry")}</Text>
    </Pressable>
  );
  if (!hasHydrated) {
    if (storageError !== "restore") {
      // Match the native splash when it has already disappeared (e.g. retry/refresh).
      return (
        <View style={styles.splash}>
          <Image
            source={require("../../../assets/splash-icon.png")}
            style={styles.logo}
            resizeMode="contain"
            accessible={false}
          />
        </View>
      );
    }
    return (
      <View style={styles.loading}>
        <Text style={styles.message} accessibilityRole="alert">
          {t("auth.restoreSessionError")}
        </Text>
        {retry}
      </View>
    );
  }
  return (
    <View style={styles.container}>
      {storageError === "save" && (
        <View style={[styles.warning, { paddingTop: insets.top + 8 }]}>
          <Text style={styles.message} accessibilityRole="alert">
            {t("auth.saveSessionError")}
          </Text>
          {retry}
        </View>
      )}
      {children}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  splash: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFDD0",
  },
  logo: { width: 240, height: 240 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 16,
    backgroundColor: Colors.parent.background,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.parent.text,
    textAlign: "center",
  },
  retry: {
    minHeight: 48,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.parent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  retryText: { color: Colors.parent.text, fontSize: 15, fontWeight: "700" },
  warning: {
    backgroundColor: "#FFF7ED",
    padding: 12,
    gap: 8,
    alignItems: "center",
  },
});
