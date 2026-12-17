import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Keyboard,
  Image,
  useWindowDimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Typography } from "../../src/constants/Typography";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";
import { OtpInput } from "../../src/components/ui/OtpInput";
import { useVerifyOtp } from "../../src/hooks/useAuthQueries";
import { useAuthControllerSendOtp } from "../../src/api/authentication/authentication";
import { APP_ROLES, useAuthStore } from "../../src/store/useAuthStore";
import { Alert } from "react-native";

export default function VerifyOtpScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const emailStr = Array.isArray(email) ? email[0] : email;
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [resendMessage, setResendMessage] = useState("");

  const { mutate: verifyOtp, isPending } = useVerifyOtp();
  const { mutateAsync: sendOtp, isPending: isResending } =
    useAuthControllerSendOtp();

  const { height } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(() =>
    Keyboard.isVisible(),
  );
  const compact = keyboardVisible || height < 600;
  const resendDeadlineRef = useRef(Date.now() + 30_000);
  const autoResentRef = useRef(false);
  const resendInFlightRef = useRef(false);
  const mountedRef = useRef(false);

  const handleResend = useCallback(async () => {
    if (!emailStr || resendInFlightRef.current) return;

    resendInFlightRef.current = true;
    setResendMessage("");
    try {
      await sendOtp({ data: { email: emailStr } });
      if (!mountedRef.current) return;
      setCode("");
      setResendMessage("Mã xác nhận mới đã được gửi đến email của bạn.");
      resendDeadlineRef.current = Date.now() + 30_000;
      setSecondsLeft(30);
    } catch {
      if (mountedRef.current) {
        setResendMessage(
          "Không thể gửi lại mã. Vui lòng kiểm tra kết nối và thử lại.",
        );
      }
    } finally {
      resendInFlightRef.current = false;
    }
  }, [emailStr, sendOtp]);

  useEffect(() => {
    mountedRef.current = true;
    autoResentRef.current = false;
    resendDeadlineRef.current = Date.now() + 30_000;
    setSecondsLeft(30);
    setResendMessage("");

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((resendDeadlineRef.current - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoResentRef.current) {
        autoResentRef.current = true;
        void handleResend();
      }
    }, 250);

    return () => {
      mountedRef.current = false;
      clearInterval(timer);
    };
  }, [handleResend]);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleVerify = () => {
    if (isPending) return;
    Keyboard.dismiss();
    if (!emailStr) {
      Alert.alert(t("common.error"), t("auth.emailMissing"));
      return;
    }

    verifyOtp(
      { data: { email: emailStr, otpCode: code } },
      {
        onSuccess: (data) => {
          Alert.alert(t("common.success"), t("auth.verificationSuccess"));

          // Set auth — the root layout middleware will detect role + family status
          // and redirect to either onboarding (no kids) or the main app.
          useAuthStore
            .getState()
            .setAuth(
              data.accessToken,
              data.user.role as typeof APP_ROLES.PARENT | typeof APP_ROLES.KID,
              data.user.id,
              data.user.fullName,
              data.user.avatarUrl,
            );
          // Navigate to a neutral point so the middleware can redirect correctly.
          if (data.user.role === APP_ROLES.KID) {
            router.replace("/(kid)/chores");
          }
          // For PARENT: middleware handles redirect after fetching family data.
        },
        onError: (error: any) => {
          Alert.alert(
            t("common.error"),
            error?.response?.data?.message || t("auth.otpInvalid"),
          );
        },
      },
    );
  };

  return (
    <AuthLayout
      title={t("auth.enterCode")}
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
              <Text style={styles.title}>{t("auth.enterCode")}</Text>
            </View>
          </View>
          <Text style={[styles.help, compact && styles.helpCompact]}>
            {`Mã xác nhận 6 số đã được gửi đến email ${emailStr || "của bạn"}.`}
          </Text>
        </View>
      }
      footer={
        <PrimaryButton
          title={isPending ? t("auth.processing") : t("common.confirm")}
          style={[
            styles.loginBtn,
            code.length === 6 && { backgroundColor: "#F59E0B" },
            (code.length < 6 || isPending) && styles.disabledBtn,
          ]}
          textStyle={styles.loginBtnText}
          onPress={handleVerify}
          accessibilityRole="button"
          accessibilityLabel={t("auth.verifyCode")}
          disabled={code.length < 6 || isPending}
        />
      }
    >
      {/* Form */}
      <View style={styles.form}>
        <OtpInput code={code} setCode={setCode} length={6} autoFocus={true} />

        <View style={styles.resendContainer}>
          <Text style={styles.resendText} accessibilityLiveRegion="polite">
            {isResending
              ? t("auth.resending")
              : secondsLeft > 0
                ? `${autoResentRef.current ? "Có thể gửi lại mã sau" : "Tự động gửi lại mã sau"} 00:${String(secondsLeft).padStart(2, "0")}`
                : t("auth.noCode")}
          </Text>
          {autoResentRef.current && secondsLeft === 0 && !isResending && (
            <Pressable
              onPress={() => void handleResend()}
              accessibilityRole="button"
              accessibilityLabel={t("auth.resendHint")}
              style={styles.resendButton}
            >
              <Text style={styles.resendButtonText}>{t("auth.resend")}</Text>
            </Pressable>
          )}
          {!!resendMessage && (
            <Text style={styles.resendMessage}>{resendMessage}</Text>
          )}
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
  resendContainer: {
    alignItems: "center",
  },
  resendText: {
    ...Typography.bodyMedium,
    color: "#64748B",
    textAlign: "center",
  },
  resendButton: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  resendButtonText: {
    ...Typography.bodyMedium,
    color: "#8DC63F",
    fontWeight: "700",
  },
  resendMessage: {
    ...Typography.bodyMedium,
    color: "#64748B",
    textAlign: "center",
  },
});
