import { useTranslation } from "../../i18n/useTranslation";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Share,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { useAuthControllerCreateInviteCode } from "../../api/authentication/authentication";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";

export interface InviteCodeModalProps {
  visible: boolean;
  onClose: () => void;
  kidName: string;
  kidId: string;
}

export function InviteCodeModal({
  visible,
  onClose,
  kidName,
  kidId,
}: InviteCodeModalProps) {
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
    if (visible && !inviteCode && !isPending) {
      handleGenerateCode();
    }
  }, [visible]);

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
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.container,
                { paddingBottom: Math.max(insets.bottom + 20, 40) },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>{t("family.inviteCode")}</Text>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Ionicons name="close" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Steps */}
              <View style={styles.stepsContainer}>
                <View style={styles.stepRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepNumber}>1</Text>
                  </View>
                  <Text style={styles.stepText}>
                    {t("onboarding.installApp")}
                  </Text>
                </View>
                <View style={styles.stepRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepNumber}>2</Text>
                  </View>
                  <Text style={styles.stepText}>
                    {t("onboarding.openApp")}{" "}
                    <Text style={{ fontWeight: "700" }}>"Con cái"</Text>
                  </Text>
                </View>
                <View style={styles.stepRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepNumber}>3</Text>
                  </View>
                  <Text style={styles.stepText}>
                    {t("onboarding.enterCode")}
                  </Text>
                </View>
              </View>

              <Text style={styles.disclaimerText}>
                {t("onboarding.inviteExpiry")}
              </Text>

              {/* Code Box */}
              <View style={styles.codeBox}>
                {isPending ? (
                  <ActivityIndicator
                    size="small"
                    color={Colors.parent.primary}
                  />
                ) : (
                  <TouchableOpacity
                    style={styles.codeContent}
                    onPress={handleCopy}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.codeText}>
                      {inviteCode || "------"}
                    </Text>
                    <Ionicons
                      name={copied ? "checkmark" : "copy-outline"}
                      size={24}
                      color={copied ? Colors.parent.primary : "#666"}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Refresh button */}
              <TouchableOpacity
                style={styles.refreshBtn}
                onPress={handleGenerateCode}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="refresh"
                  size={18}
                  color={Colors.parent.primary}
                />
                <Text style={styles.refreshBtnText}>Tạo lại Mã mời</Text>
              </TouchableOpacity>

              {/* Share button */}
              <TouchableOpacity
                style={styles.shareBtn}
                onPress={handleShare}
                activeOpacity={0.8}
              >
                <Text style={styles.shareBtnText}>Chia sẻ Liên kết Mời</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  container: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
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
    marginBottom: 24,
    gap: 16,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#E6F4D7",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    color: Colors.parent.primary,
    fontWeight: "600",
    fontSize: 12,
  },
  stepText: {
    fontSize: 15,
    color: "#1E293B",
  },
  disclaimerText: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 24,
    lineHeight: 20,
  },
  codeBox: {
    backgroundColor: "#E2E8F0",
    borderRadius: 16,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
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
    letterSpacing: 4,
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 24,
  },
  refreshBtnText: {
    color: Colors.parent.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  shareBtn: {
    backgroundColor: Colors.parent.primary,
    borderRadius: 12,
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
