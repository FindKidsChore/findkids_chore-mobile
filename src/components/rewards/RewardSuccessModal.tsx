import { useTranslation } from "../../i18n/useTranslation";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";

interface RewardSuccessModalProps {
  visible: boolean;
  onClose: () => void;
  name?: string;
  iconUrl?: string | null;
  points?: number;
}

export function RewardSuccessModal({
  visible,
  onClose,
  name,
  iconUrl,
  points,
}: RewardSuccessModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
        >
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <Text style={styles.title}>{t("rewards.congrats")}</Text>

          <View style={styles.subtitleContainer}>
            <Text style={styles.subtitleText}>
              Giỏi lắm! Bạn đã đổi{" "}
              <Text style={styles.pointsText}>{points}</Text>
            </Text>
            <LottieView
              source={require("../../../assets/lottie/star.json")}
              autoPlay
              loop={false}
              style={{ width: 22, height: 22, marginHorizontal: 2 }}
            />
            <Text style={styles.subtitleText}>cho phần thưởng '{name}'</Text>
          </View>

          <View style={styles.iconCircle}>
            {iconUrl ? (
              <Image
                source={{ uri: iconUrl }}
                style={styles.icon}
                resizeMode="contain"
              />
            ) : (
              <Ionicons
                name="gift-outline"
                size={48}
                color={Colors.parent.primary}
              />
            )}
          </View>

          <Text style={styles.description}>
            {t("rewards.keepGoing")}
          </Text>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.doneButtonText}>Xong</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  title: {
    ...Typography.h2,
    fontSize: 22,
    color: "#0F172A",
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 12,
  },
  subtitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  subtitleText: {
    ...Typography.bodyMedium,
    color: "#0F172A",
    textAlign: "center",
  },
  pointsText: {
    ...Typography.bodyMedium,
    color: "#F97316",
    fontWeight: "bold",
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  icon: {
    width: 60,
    height: 60,
  },
  description: {
    ...Typography.bodyMedium,
    color: "#0F172A",
    textAlign: "center",
    paddingHorizontal: 16,
    marginBottom: 32,
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: Colors.parent.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: "100%",
    alignItems: "center",
  },
  doneButtonText: {
    ...Typography.bodyLarge,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
