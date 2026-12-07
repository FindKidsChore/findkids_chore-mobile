import { useTranslation } from "../../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Alert,
} from "react-native";
import { useRouter, Link } from "expo-router";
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

  const handleRegister = () => {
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
    <AuthLayout title={t("auth.signUp")} extraScrollHeight={20}>
      {/* Form */}
      <View style={styles.form}>
        <Text style={styles.label}>{t("auth.fullName")}</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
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

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputContainer}>
          <TextInput
            ref={emailRef}
            style={styles.input}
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

        <Text style={styles.label}>{t("auth.password")}</Text>
        <View style={styles.inputContainer}>
          <TextInput
            ref={passwordRef}
            style={styles.input}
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

        <Text style={styles.label}>{t("auth.confirmPassword")}</Text>
        <View style={styles.inputContainer}>
          <TextInput
            ref={confirmPasswordRef}
            style={styles.input}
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

        <PrimaryButton
          title={isPending ? t("auth.processing") : t("auth.signUpNow")}
          style={styles.registerBtn}
          textStyle={styles.registerBtnText}
          onPress={handleRegister}
          accessibilityRole="button"
          accessibilityLabel={t("auth.signUpNow")}
          accessibilityHint={t("auth.signUpHint")}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>{t("auth.alreadyHaveAccount")} </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityRole="link"
          accessibilityLabel={t("auth.goToSignIn")}
          style={styles.footerLink}
        >
          <Text style={styles.loginText}>{t("auth.signIn")}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    flex: 1,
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
    marginBottom: 20,
    backgroundColor: "#F8FAFC",
  },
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
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#8DC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 12,
    marginBottom: 32,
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
    paddingBottom: 40,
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
