import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useRef, useState } from "react";
import axios from "axios";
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
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [birthday, setBirthday] = useState("");
  const googleInFlight = useRef(false);

  const handleGoogle = async () => {
    if (googleInFlight.current) return;
    Keyboard.dismiss();
    if (!googleWebClientId) {
      Alert.alert(
        t("auth.googleNotConfigured"),
        t("auth.googleConfiguration"),
      );
      return;
    }

    let birthDate: string | undefined;
    if (googleToken) {
      const value = birthday.trim();
      const date = new Date(value + "T00:00:00.000Z");
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value ||
        date > new Date()
      ) {
        Alert.alert(
          t("auth.invalidBirthday"),
          t("auth.birthdayFormat"),
        );
        return;
      }
      birthDate = date.toISOString();
    }

    googleInFlight.current = true;
    setGoogleBusy(true);
    let token = googleToken;
    try {
      if (!token) {
        token = await getGoogleIdToken(googleWebClientId);
        if (!token) return;
      }
      const data = await authControllerSocialLogin({
        provider: "GOOGLE",
        token,
        birthday: birthDate,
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
      setGoogleToken(null);
      if (data.user.role !== APP_ROLES.PARENT) router.replace("/(kid)/chores");
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.data?.message ===
          "Birthday is required to create a new account" &&
        token
      ) {
        setGoogleToken(token);
        return;
      }
      if (axios.isAxiosError(error) && error.response?.status === 401)
        setGoogleToken(null);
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
          <>
            {googleToken && (
              <TextInput
                style={styles.birthdayInput}
                accessibilityLabel={t("common.birthday")}
                placeholder={t("auth.birthdayPlaceholder")}
                value={birthday}
                onChangeText={setBirthday}
                editable={!googleBusy}
              />
            )}
            <PrimaryButton
              title="Google"
              style={[styles.btn, styles.btnGoogle]}
              onPress={() => void handleGoogle()}
              disabled={googleBusy}
              accessibilityRole="button"
            >
              <AntDesign
                name="google"
                size={20}
                color="#000"
                style={styles.icon}
              />
              <Text style={[styles.btnText, styles.btnTextGoogle]}>
                {googleBusy
                  ? t("auth.connecting")
                  : googleToken
                    ? t("auth.createAccount")
                    : t("auth.google")}
              </Text>
            </PrimaryButton>
            {googleToken && !googleBusy && (
              <PrimaryButton
                title={t("common.cancel")}
                variant="secondary"
                onPress={() => setGoogleToken(null)}
              />
            )}
          </>
        )}
        <PrimaryButton
          title="Email"
          style={[styles.btn, styles.btnGoogle]}
          onPress={() => router.push("/(auth)/sign-in")}
        >
          <AntDesign name="login" size={20} color="#000" style={styles.icon} />
          <Text style={[styles.btnText, styles.btnTextLogin]}>{t("auth.signIn")}</Text>
        </PrimaryButton>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t("auth.or")}</Text>
          <View style={styles.dividerLine} />
        </View>

        <PrimaryButton
          title={t("auth.joinWithCode")}
          style={[styles.btn, styles.btnCode]}
          onPress={() => router.push("/(auth)/join")}
        >
          <Text style={[styles.btnText, styles.btnTextCode]}>
            {t("auth.joinWithCode")}
          </Text>
        </PrimaryButton>

        <Text style={styles.footerText}>
          {t("auth.termsIntro")}{" "}
          <Text style={styles.linkText}>{t("auth.terms")}</Text>{" "}{t("auth.and")}{" "}
          <Text style={styles.linkText}>{t("auth.privacy")}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  birthdayInput: {
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: "#FFF",
    color: "#0F172A",
    borderRadius: 12,
    marginBottom: 8,
  },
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
    backgroundColor: "#F5F5F7",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: 16,
    marginBottom: 16,
  },
  icon: {
    marginRight: 12,
  },
  btnText: {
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
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  linkText: {
    color: Colors.parent.primary,
  },
});
