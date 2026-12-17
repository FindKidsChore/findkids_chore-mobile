import { useTranslation } from "../../i18n/useTranslation";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Share,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useAuthControllerCreateInviteCode } from "../../api/authentication/authentication";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";

interface OnboardingInviteModalProps {
  visible: boolean;
  kidName: string;
  kidId: string;
  /** Dismisses the invite sheet on the Tasks screen. */
  onDone: () => void;
}

/**
 * Bottom-sheet modal that generates an invite code for the first kid
 * created during onboarding, after the parent reaches the Tasks screen.
 */
export function OnboardingInviteModal({
  visible,
  kidName,
  kidId,
  onDone,
}: OnboardingInviteModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { mutate: createInviteCode, isPending } =
    useAuthControllerCreateInviteCode({
      mutation: {
        onSuccess: (data) => {
          setInviteCode(data.inviteCode);
          setExpiresAt(data.expiresAt);
        },
        onError: (err) => {
          console.log("Failed to create invite code", err);
        },
      },
    });

  useEffect(() => {
    if (visible && kidId && !inviteCode && !isPending) {
      handleGenerateCode();
    }
  }, [visible, kidId]);

  const handleGenerateCode = () => {
    if (kidId) {
      createInviteCode({ data: { userId: kidId } });
    }
  };

  const handleCopy = async () => {
    if (inviteCode) {
      await Clipboard.setStringAsync(inviteCode);
      setCopied(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (inviteCode) {
      try {
        await Share.share({
          message: `Mã mời tham gia FindKids Chore của bé ${kidName} là: ${inviteCode}. Tải app để sử dụng nhé!`,
        });
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onDone}
    >
      {/* Semi-transparent backdrop — tapping it does nothing (required flow) */}
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.container,
            { paddingBottom: Math.max(insets.bottom + 20, 40) },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t("family.inviteCode")}</Text>
            <TouchableOpacity
              haptic={false}
              style={styles.closeBtn}
              onPress={onDone}
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
            >
              <Ionicons name="close" size={18} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Steps */}
          <View style={styles.stepsContainer}>
            {[
              "Tải ứng dụng về thiết bị của bé.",
              'Mở và chọn "Con là Em bé"',
              "Nhập mã mời bên dưới.",
            ].map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <Text style={styles.stepNumber}>{idx + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.disclaimerText}>
            {t("onboarding.inviteExpiry")}
          </Text>

          {/* Code Box */}
          <View style={styles.codeBox}>
            {isPending ? (
              <ActivityIndicator size="small" color={Colors.parent.primary} />
            ) : (
              <TouchableOpacity
                style={styles.codeContent}
                onPress={handleCopy}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t("onboarding.copyInvite")}
              >
                <Text style={styles.codeText}>{inviteCode || "------"}</Text>
                <Ionicons
                  name={copied ? "checkmark" : "copy-outline"}
                  size={24}
                  color={copied ? Colors.parent.primary : "#666"}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Regenerate */}
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleGenerateCode}
            activeOpacity={0.7}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel={t("onboarding.regenerate")}
          >
            <Ionicons name="refresh" size={18} color={Colors.parent.primary} />
            <Text style={styles.refreshBtnText}>Tạo lại Mã mời</Text>
          </TouchableOpacity>

          {/* Share / Done */}
          <TouchableOpacity
            style={styles.shareBtn}
            onPress={handleShare}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("onboarding.shareInvite")}
          >
            <Text style={styles.shareBtnText}>Chia sẻ Liên kết Mời</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  container: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    ...Typography.h2,
    fontSize: 24,
    color: "#000",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  stepsContainer: {
    marginBottom: 20,
    gap: 14,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  stepNumber: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.parent.textMuted,
    width: 16,
  },
  stepText: {
    fontSize: 15,
    color: "#1E293B",
    flex: 1,
  },
  disclaimerText: {
    fontSize: 13,
    color: Colors.parent.textMuted,
    marginBottom: 20,
    lineHeight: 20,
  },
  codeBox: {
    backgroundColor: "#E2E8F0",
    borderRadius: 16,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  codeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  codeText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#000",
    letterSpacing: 6,
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  refreshBtnText: {
    color: Colors.parent.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  shareBtn: {
    backgroundColor: Colors.parent.primary,
    borderRadius: 14,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  shareBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
