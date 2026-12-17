import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Image,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Typography } from "../../src/constants/Typography";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState("");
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

  return (
    <AuthLayout
      title={t("auth.forgot")}
      titleContent={
        <View>
          <View style={[styles.brand, compact && styles.brandCompact]}>
            <Image
              source={require("../../assets/icon.png")}
              style={compact ? styles.logoCompact : styles.logo}
              resizeMode="contain"
              accessibilityLabel="FindKids Chore"
            />
            <View
              style={[styles.brandCopy, compact && styles.brandCopyCompact]}
            >
              <Text style={styles.brandName}>FindKids Chore</Text>
              <Text style={styles.title}>{t("auth.forgot")}</Text>
            </View>
          </View>
          <Text style={[styles.help, compact && styles.helpCompact]}>
            {t("auth.forgotHelp")}
          </Text>
        </View>
      }
      footer={
        <PrimaryButton
          haptic={false}
          title={t("common.continue")}
          style={[styles.loginBtn, !email && styles.disabledBtn]}
          textStyle={styles.loginBtnText}
          onPress={() => {
            Keyboard.dismiss();
            router.push({ pathname: "/(auth)/verify-otp", params: { email } });
          }}
          accessibilityRole="button"
          accessibilityLabel={t("common.continue")}
          accessibilityHint={t("auth.getCodeHint")}
          disabled={!email}
        />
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
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            blurOnSubmit={true}
            accessibilityLabel={t("auth.emailField")}
          />
        </View>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: "center", gap: 8, marginBottom: 20, marginTop: 8 },
  brandCompact: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 12,
    marginTop: 0,
  },
  logo: { width: 112, height: 112 },
  logoCompact: { width: 52, height: 52 },
  brandCopy: { alignItems: "center", gap: 4, flexShrink: 1 },
  brandCopyCompact: { alignItems: "flex-start" },
  brandName: { fontSize: 14, fontWeight: "600", color: "#4D7C0F" },
  title: { fontSize: 28, lineHeight: 36, fontWeight: "700", color: "#0F172A" },
  help: {
    ...Typography.bodyMedium,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
  },
  helpCompact: { marginBottom: 20 },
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
  disabledBtn: { opacity: 0.5 },
  loginBtnText: {
    ...Typography.bodyLarge,
    color: "#FFF",
    fontWeight: "bold",
  },
});
