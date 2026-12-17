import { useTranslation } from "../../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Alert,
  Image,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Typography } from "../../src/constants/Typography";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";
import { useRegister } from "../../src/hooks/useAuthQueries";

export default function SignUpScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutate: register, isPending } = useRegister();

  // Refs for auto-focusing next input
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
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

  const handleRegister = () => {
    if (isPending) return;
    Keyboard.dismiss();
    if (!fullName || !email || !password) {
      Alert.alert(t("common.error"), t("auth.requiredFields"));
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert(t("common.error"), t("auth.passwordMismatch"));
      return;
    }

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts.length > 1 ? nameParts[0] : fullName;
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    register(
      { data: { email, password, firstName, lastName } },
      {
        onSuccess: () => {
          // Go to OTP verify screen with email
          router.push(`/(auth)/verify-otp?email=${encodeURIComponent(email)}`);
        },
        onError: (error: any) => {
          Alert.alert(
            t("auth.registrationError"),
            error?.response?.data?.message || t("common.genericError"),
          );
        },
      },
    );
  };

  return (
    <AuthLayout
      title={t("auth.signUp")}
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
            <Text style={styles.title}>{t("auth.signUp")}</Text>
          </View>
        </View>
      }
      footer={
        <View>
          <PrimaryButton
            title={isPending ? t("auth.processing") : t("auth.signUpNow")}
            style={styles.registerBtn}
            textStyle={styles.registerBtnText}
            onPress={handleRegister}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel={t("auth.signUpNow")}
            accessibilityHint={t("auth.signUpHint")}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {t("auth.alreadyHaveAccount")}{" "}
            </Text>
            <TouchableOpacity
              haptic={false}
              onPress={() => router.back()}
              accessibilityRole="link"
              accessibilityLabel={t("auth.goToSignIn")}
              style={styles.footerLink}
            >
              <Text style={styles.loginText}>{t("auth.signIn")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      }
    >
      {/* Form */}
      <View style={styles.form}>
        <Text style={[styles.label, compact && styles.labelCompact]}>
          {t("auth.fullName")}
        </Text>
        <View
          style={[
            styles.inputContainer,
            compact && styles.inputContainerCompact,
          ]}
        >
          <TextInput
            style={[styles.input, compact && styles.inputCompact]}
            placeholder={t("auth.fullNamePlaceholder")}
            placeholderTextColor="#94A3B8"
            autoFocus={true}
            value={fullName}
            onChangeText={setFullName}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            blurOnSubmit={false}
            accessibilityLabel={t("auth.fullNameField")}
            accessibilityHint={t("auth.fullNameHint")}
          />
        </View>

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
            ref={emailRef}
            style={[styles.input, compact && styles.inputCompact]}
            placeholder={t("auth.emailPlaceholder")}
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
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
            placeholder={t("auth.createPassword")}
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            returnKeyType="next"
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            blurOnSubmit={false}
            accessibilityLabel={t("auth.passwordField")}
          />
          <TouchableOpacity
            style={styles.eyeBtn}
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? t("auth.hidePassword") : t("auth.showPassword")
            }
          >
            <Feather
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, compact && styles.labelCompact]}>
          {t("auth.confirmPassword")}
        </Text>
        <View
          style={[
            styles.inputContainer,
            compact && styles.inputContainerCompact,
          ]}
        >
          <TextInput
            ref={confirmPasswordRef}
            style={[styles.input, compact && styles.inputCompact]}
            placeholder={t("auth.confirmPasswordPlaceholder")}
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            returnKeyType="done"
            onSubmitEditing={handleRegister}
            accessibilityLabel={t("auth.confirmPasswordField")}
          />
          <TouchableOpacity
            style={styles.eyeBtn}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            accessibilityRole="button"
            accessibilityLabel={
              showConfirmPassword
                ? t("auth.hideConfirmPassword")
                : t("auth.showConfirmPassword")
            }
          >
            <Feather
              name={showConfirmPassword ? "eye-off" : "eye"}
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>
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
  registerBtn: {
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
  registerBtnText: {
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
  loginText: {
    ...Typography.bodyMedium,
    color: "#4D7C0F",
    fontWeight: "bold",
  },
});
