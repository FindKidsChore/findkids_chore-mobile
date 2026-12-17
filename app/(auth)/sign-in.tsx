import { useTranslation } from "../../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Image,
  useWindowDimensions,
} from "react-native";
import { useRouter, Link } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Typography } from "../../src/constants/Typography";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";
import { useLogin } from "../../src/hooks/useAuthQueries";
import { Alert } from "react-native";
import { APP_ROLES, useAuthStore } from "../../src/store/useAuthStore";

export default function SignInScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLogin();

  const passwordRef = useRef<TextInput>(null);
  const { height } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(() =>
    Keyboard.isVisible(),
  );
  const compact = keyboardVisible || height < 600;
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const handleLogin = () => {
    if (isPending) return;
    Keyboard.dismiss();
    if (!email || !password) {
      Alert.alert(t("common.error"), t("auth.credentialsRequired"));
      return;
    }

    login(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          const userName =
            (data.user as any).fullName || (data.user as any).name;
          useAuthStore
            .getState()
            .setAuth(
              data.accessToken,
              data.user.role as typeof APP_ROLES.PARENT | typeof APP_ROLES.KID,
              data.user.id,
              userName,
              data.user.avatarUrl,
            );

          // For KID navigate directly; for PARENT the root middleware
          // will check family members and redirect to onboarding if no kids exist.
          if (data.user.role !== APP_ROLES.PARENT) {
            router.replace("/(kid)/chores");
          }
        },
        onError: (error: any) => {
          if (!error.response) {
            Alert.alert(t("auth.connectionError"), t("auth.connectionHelp"));
          } else if (error.response?.data?.message === "UNVERIFIED_EMAIL") {
            Alert.alert(t("auth.unverified"), t("auth.unverifiedDetail"), [
              {
                text: t("auth.verifyNow"),
                onPress: () =>
                  router.push(
                    `/(auth)/verify-otp?email=${encodeURIComponent(email)}`,
                  ),
              },
            ]);
          } else {
            Alert.alert(t("auth.signInError"), t("auth.invalidCredentials"));
          }
        },
      },
    );
  };

  return (
    <AuthLayout
      title={t("auth.signIn")}
      titleContent={
        <View style={[styles.brand, compact && styles.brandCompact]}>
          <Image
            source={require("../../assets/icon.png")}
            style={compact ? styles.logoCompact : styles.logo}
            resizeMode="contain"
            accessibilityLabel="FindKids Chore"
          />
          <View style={[styles.brandCopy, compact && styles.brandCopyCompact]}>
            <Text style={styles.brandName}>FindKids Chore</Text>
            <Text style={styles.title}>{t("auth.signIn")}</Text>
          </View>
        </View>
      }
      footer={
        <View>
          <PrimaryButton
            title={isPending ? t("auth.processing") : t("auth.signIn")}
            style={styles.loginBtn}
            textStyle={styles.loginBtnText}
            onPress={handleLogin}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel={t("auth.signIn")}
            accessibilityHint={t("auth.signInHint")}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("auth.noAccount")} </Text>
            <Link href="/(auth)/sign-up" asChild>
              <TouchableOpacity
                haptic={false}
                accessibilityRole="link"
                accessibilityLabel={t("auth.goToSignUp")}
                style={styles.footerLink}
              >
                <Text style={styles.registerText}>{t("auth.signUpNow")}</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      }
    >
      {/* Form */}
      <View style={styles.form}>
        <Text style={[styles.label, compact && styles.labelCompact]}>
          Email
        </Text>
        <View
          style={[
            styles.inputContainer,
            compact && styles.inputContainerCompact,
          ]}
        >
          <TextInput
            style={[styles.input, compact && styles.inputCompact]}
            placeholder={t("auth.emailPlaceholder")}
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            autoFocus={true}
            value={email}
            onChangeText={setEmail}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            blurOnSubmit={false}
            accessibilityLabel={t("auth.emailField")}
          />
        </View>

        <Text style={[styles.label, compact && styles.labelCompact]}>
          {t("auth.password")}
        </Text>
        <View
          style={[
            styles.inputContainer,
            compact && styles.inputContainerCompact,
          ]}
        >
          <TextInput
            ref={passwordRef}
            style={[styles.input, compact && styles.inputCompact]}
            placeholder={t("auth.passwordPlaceholder")}
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            accessibilityLabel={t("auth.passwordField")}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeBtn}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? t("auth.hidePassword") : t("auth.showPassword")
            }
          >
            <Feather
              name={showPassword ? "eye" : "eye-off"}
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          haptic={false}
          style={styles.forgotBtn}
          accessibilityRole="button"
          accessibilityLabel={t("auth.forgot")}
          onPress={() => router.push("/(auth)/forgot-password")}
        >
          <Text style={styles.forgotText}>{t("auth.forgotQuestion")}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: "center", gap: 8, marginBottom: 28, marginTop: 8 },
  brandCompact: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 12,
    marginTop: 0,
  },
  logo: { width: 112, height: 112 },
  logoCompact: { width: 52, height: 52 },
  brandCopy: { alignItems: "center", gap: 4 },
  brandCopyCompact: { alignItems: "flex-start" },
  brandName: { fontSize: 14, fontWeight: "600", color: "#4D7C0F" },
  title: { fontSize: 28, lineHeight: 36, fontWeight: "700", color: "#0F172A" },
  form: {
    paddingBottom: 8,
  },
  label: {
    ...Typography.bodyMedium,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: "#F8FAFC",
  },
  labelCompact: { marginBottom: 6 },
  inputContainerCompact: { marginBottom: 10 },
  inputCompact: { height: 48 },
  input: {
    flex: 1,
    height: 52,
    paddingHorizontal: 16,
    color: "#0F172A",
    ...Typography.bodyMedium,
  },
  eyeBtn: {
    padding: 12,
  },
  forgotBtn: {
    alignSelf: "flex-end",
    paddingVertical: 12,
    minHeight: 44,
  },
  forgotText: {
    ...Typography.bodyMedium,
    color: "#4D7C0F",
    fontWeight: "600",
  },
  loginBtn: {
    backgroundColor: "#8DC63F",
    minHeight: 52,
    paddingVertical: 12,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#8DC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    ...Typography.bodyLarge,
    color: "#FFF",
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    marginTop: 4,
  },
  footerText: {
    ...Typography.bodyMedium,
    color: "#64748B",
  },
  footerLink: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  registerText: {
    ...Typography.bodyMedium,
    color: "#4D7C0F",
    fontWeight: "bold",
  },
});
