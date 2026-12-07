import { useTranslation } from "../../i18n/useTranslation";
import React from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface RewardErrorModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message: string;
}

export function RewardErrorModal({
  visible,
  onClose,
  title = "Rất tiếc! 😢",
  message,
}: RewardErrorModalProps) {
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

          <View style={styles.iconCircle}>
            <Ionicons name="alert-circle" size={48} color="#EF4444" />
          </View>

          <Text style={styles.title}>{title}</Text>

          <Text style={styles.description}>{message}</Text>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.doneButtonText}>{t("common.close")}</Text>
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
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    ...Typography.h2,
    fontSize: 22,
    color: "#0F172A",
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    ...Typography.bodyMedium,
    color: "#334155",
    textAlign: "center",
    paddingHorizontal: 16,
    marginBottom: 32,
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: "#EF4444",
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
