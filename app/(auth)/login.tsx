import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useRef, useState } from "react";
import { authControllerSocialLogin } from "../../src/api/authentication/authentication";
import { googleWebClientId } from "../../src/configs/envConfig";
import { getGoogleIdToken } from "../../src/services/googleSignIn";
import { APP_ROLES, useAuthStore } from "../../src/store/useAuthStore";
import {
  View,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  Platform,
  Alert,
  Keyboard,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { Typography } from "../../src/constants/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [googleBusy, setGoogleBusy] = useState(false);
  const googleInFlight = useRef(false);

  const handleGoogle = async () => {
    if (googleInFlight.current) return;
    Keyboard.dismiss();
    if (!googleWebClientId) {
      Alert.alert(t("auth.googleNotConfigured"), t("auth.googleConfiguration"));
      return;
    }

    googleInFlight.current = true;
    setGoogleBusy(true);
    try {
      const token = await getGoogleIdToken(googleWebClientId);
      if (!token) return;
      const data = await authControllerSocialLogin({
        provider: "GOOGLE",
        token,
      });
      useAuthStore
        .getState()
        .setAuth(
          data.accessToken,
          data.user.role as typeof APP_ROLES.PARENT | typeof APP_ROLES.KID,
          data.user.id,
          data.user.fullName,
          data.user.avatarUrl,
        );
      if (data.user.role !== APP_ROLES.PARENT) router.replace("/(kid)/chores");
    } catch {
      Alert.alert(t("auth.googleSignIn"), t("auth.googleError"));
    } finally {
      googleInFlight.current = false;
      setGoogleBusy(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <TouchableWithoutFeedback onPress={() => router.back()}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <View
        style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}
      >
        <View style={styles.sheetHeader}>
          <View style={styles.headingCopy}>
            <Text style={styles.sheetTitle}>{t("auth.parentEntry")}</Text>
            <Text style={styles.sheetHint}>{t("auth.chooseMethod")}</Text>
          </View>
          <TouchableOpacity
            haptic={false}
            style={styles.closeButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          >
            <Ionicons name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>
        <ScrollView
          style={styles.sheetBody}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetBodyContent}
        >
          {Platform.OS === "ios" && (
            <PrimaryButton
              title="Apple"
              style={[styles.btn, styles.btnApple]}
              onPress={() => {}}
            >
              <AntDesign
                name="apple"
                size={20}
                color="#FFF"
                style={styles.icon}
              />
              <Text style={[styles.btnText, styles.btnTextApple]}>
                {t("auth.apple")}
              </Text>
            </PrimaryButton>
          )}

          {Platform.OS === "android" && (
            <PrimaryButton
              title="Google"
              style={[styles.btn, styles.btnGoogle]}
              onPress={() => void handleGoogle()}
              disabled={googleBusy}
              accessibilityRole="button"
              accessibilityLabel={t("auth.google")}
              accessibilityState={{ disabled: googleBusy, busy: googleBusy }}
            >
              <AntDesign
                name="google"
                size={20}
                color="#000"
                style={styles.icon}
              />
              <Text style={[styles.btnText, styles.btnTextGoogle]}>
                {googleBusy ? t("auth.connecting") : t("auth.google")}
              </Text>
            </PrimaryButton>
          )}
          <PrimaryButton
            haptic={false}
            title={t("auth.emailSignIn")}
            accessibilityRole="button"
            accessibilityLabel={t("auth.emailSignIn")}
            style={[styles.btn, styles.btnGoogle]}
            onPress={() => router.push("/(auth)/sign-in")}
          >
            <AntDesign name="mail" size={20} color="#000" style={styles.icon} />
            <Text style={[styles.btnText, styles.btnTextLogin]}>
              {t("auth.emailSignIn")}
            </Text>
          </PrimaryButton>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t("auth.or")}</Text>
            <View style={styles.dividerLine} />
          </View>

          <PrimaryButton
            haptic={false}
            title={t("auth.joinWithCode")}
            accessibilityRole="button"
            style={[styles.btn, styles.btnCode]}
            onPress={() => router.push("/(auth)/join")}
          >
            <Text style={[styles.btnText, styles.btnTextCode]}>
              {t("auth.joinWithCode")}
            </Text>
          </PrimaryButton>

          <Text style={styles.footerText}>
            {t("auth.termsIntro")}{" "}
            <Text style={styles.linkText}>{t("auth.terms")}</Text>{" "}
            {t("auth.and")}{" "}
            <Text style={styles.linkText}>{t("auth.privacy")}</Text>
          </Text>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    maxHeight: "90%",
    backgroundColor: "#F5F5F7",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 20,
    flexShrink: 0,
  },
  headingCopy: { flex: 1 },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  sheetHint: { fontSize: 14, lineHeight: 20, color: "#64748B" },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EEF5",
  },
  sheetBody: { flexShrink: 1 },
  sheetBodyContent: { paddingBottom: 8 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 16,
  },
  icon: {
    marginRight: 12,
  },
  btnText: {
    flexShrink: 1,
    textAlign: "center",
    ...Typography.bodyLarge,
    fontWeight: "600",
  },
  btnApple: {
    backgroundColor: "#000",
  },
  btnTextApple: {
    fontFamily: "Inter_600SemiBold",
    color: "#FFF",
  },
  btnGoogle: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  btnTextGoogle: {
    fontFamily: "Inter_600SemiBold",
    color: "#000",
  },
  btnTextLogin: {
    fontFamily: "Inter_600SemiBold",
    color: "#000",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },
  btnCode: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 32,
  },
  btnTextCode: {
    fontWeight: "bold",
    color: "#65A30D",
  },
  footerText: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 14,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  linkText: {
    color: "#4D7C0F",
  },
});
