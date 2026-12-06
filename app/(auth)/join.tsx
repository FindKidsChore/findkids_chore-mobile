import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text, Keyboard } from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import { Typography } from "../../src/constants/Typography";
import { useAuthStore, Role, APP_ROLES } from "../../src/store/useAuthStore";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";
import { OtpInput } from "../../src/components/ui/OtpInput";
import { useAuthControllerJoinFamily } from "../../src/api/authentication/authentication";
import * as Haptics from "expo-haptics";
import { Alert } from "react-native";

export default function JoinScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [code, setCode] = useState("");
  const joinMutation = useAuthControllerJoinFamily();

  const isCodeComplete = code.length === 6;

  const handleJoin = () => {
    if (!isCodeComplete) return;
    Keyboard.dismiss();

    joinMutation.mutate(
      { data: { inviteCode: code } },
      {
        onSuccess: (data) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          if (data && data.accessToken && data.user) {
            setAuth(
              data.accessToken,
              data.user.role as Role,
              data.user.id,
              data.user.fullName,
              data.user.avatarUrl,
            );

            if (
              data.user.email === null &&
              data.user.role === APP_ROLES.PARENT
            ) {
              Alert.alert(t("auth.joinNotice"), t("auth.joinNoticeDetail"));
            }

            if (data.user.role === APP_ROLES.PARENT) {
              router.replace("/(parent)/approval");
            } else {
              router.replace("/(kid)/chores");
            }
          }
        },
        onError: (error: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          const msg =
            error?.response?.data?.message ||
            "Mã mời không hợp lệ hoặc đã hết hạn.";
          alert(msg);
        },
      },
    );
  };

  // Tự động gọi API khi nhập đủ 6 số
  useEffect(() => {
    if (isCodeComplete) {
      handleJoin();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCodeComplete]);

  return (
    <AuthLayout
      title={t("auth.join")}
      subtitle={t("auth.enterInvite")}
      footer={
        <PrimaryButton
          title={
            joinMutation.isPending ? t("auth.processingUpper") : t("auth.join")
          }
          style={[styles.joinBtn, isCodeComplete && styles.joinBtnActive]}
          textStyle={[
            styles.joinBtnText,
            isCodeComplete && styles.joinBtnTextActive,
          ]}
          onPress={handleJoin}
          disabled={!isCodeComplete || joinMutation.isPending}
          accessibilityRole="button"
          accessibilityState={{
            disabled: !isCodeComplete || joinMutation.isPending,
            busy: joinMutation.isPending,
          }}
        />
      }
    >
      <View style={styles.form}>
        <OtpInput code={code} setCode={setCode} length={6} autoFocus={true} />

        <Text style={styles.instructionTitle}>{t("auth.findCode")}</Text>

        <View style={styles.instructionList}>
          <StepItem number="1" text={t("auth.openParent")} />
          <StepItem
            number="2"
            text={
              <Text>
                {t("auth.openSettings")}{" "}
                <AntDesign name="arrow-right" size={14} color="#000" />{" "}
                {t("family.title")}
              </Text>
            }
          />
          <StepItem number="3" text={t("auth.selectChild")} />
          <StepItem number="4" text={t("auth.copyOrShare")} />
        </View>
      </View>
    </AuthLayout>
  );
}

const StepItem = ({
  number,
  text,
}: {
  number: string;
  text: React.ReactNode;
}) => (
  <View style={styles.stepItem}>
    <View style={styles.stepCircle}>
      <Text style={styles.stepNumber}>{number}</Text>
    </View>
    <Text style={styles.stepText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  form: {
    flex: 1,
  },
  instructionTitle: {
    ...Typography.bodyLarge,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  instructionList: {
    marginBottom: 32,
    gap: 12,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepCircle: {
    flexShrink: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#DCFCE7", // Light green
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  stepNumber: {
    color: "#166534", // Dark green
    fontWeight: "bold",
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    ...Typography.bodyMedium,
    color: "#000",
  },
  joinBtn: {
    backgroundColor: "#E2E8F0", // Disabled gray
    minHeight: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  joinBtnActive: {
    backgroundColor: "#8DC63F", // Green when active
    shadowColor: "#8DC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  joinBtnText: {
    ...Typography.bodyLarge,
    color: "#94A3B8", // Disabled text
    fontFamily: "Inter_700Bold",
  },
  joinBtnTextActive: {
    color: "#FFF",
  },
});
