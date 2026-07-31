import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { View, Text, StyleSheet, Modal, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";
import { useRef, useState } from "react";

export interface StarBalanceModalProps {
  visible: boolean;
  onClose: () => void;
  kidName: string;
  points: number;
  avatarUrl?: string;
}

export function StarBalanceModal({
  visible,
  onClose,
  kidName,
  points,
  avatarUrl,
}: StarBalanceModalProps) {
  const insets = useSafeAreaInsets();
  const lottieRef = useRef<LottieView>(null);

  const handlePress = () => {
    // Reset về frame 0 và chạy lại 1 lần
    lottieRef.current?.reset();
    lottieRef.current?.play();
  };
  const handleAction = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    alert("Tính năng này sẽ được cập nhật trong phiên bản tiếp theo!");
  };

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    kidName || "Bé",
  )}&background=FEF3C7&color=F59E0B`;
  const displayAvatar = avatarUrl || fallbackAvatar;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View
          style={[styles.modalHeader, { paddingTop: Math.max(insets.top, 16) }]}
        >
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Ionicons name="chevron-back" size={24} color="#F59E0B" />
            <Text style={styles.backText}>Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Số Dư Sao</Text>
          <View style={styles.headerRight} />
        </View>

        <View style={styles.contentContainer}>
          {/* Avatar & Points Section */}
          <View style={styles.profileSection}>
            <View style={styles.avatarCircle}>
              <Image
                source={{ uri: displayAvatar }}
                style={styles.avatarImg}
                resizeMode="cover"
              />
            </View>
            <Text style={styles.kidName}>{kidName}</Text>

            <TouchableOpacity
              style={styles.pointsBadge}
              onPress={handlePress}
              activeOpacity={0.7}
            >
              <Text style={styles.pointsNumber}>{points}</Text>
              <LottieView
                ref={lottieRef}
                source={require("../../../assets/lottie/star.json")}
                autoPlay={true} // Tự chạy 1 lần khi vừa mount
                loop={false} // Luôn để false vì chỉ chạy 1 lần
                style={{ width: 32, height: 32, transform: [{ scale: 3.0 }] }}
              />
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          {/* <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleAction}>
              <Ionicons name="add-circle-outline" size={20} color={Colors.parent.primary} />
              <Text style={styles.actionText}>Điều chỉnh</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleAction}>
              <Ionicons name="refresh" size={20} color={Colors.parent.primary} />
              <Text style={styles.actionText}>Đặt lại</Text>
            </TouchableOpacity>
          </View> */}

          {/* History Section */}
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Lịch sử</Text>

            <View style={styles.emptyState}>
              <LottieView
                source={require("../../../assets/lottie/history-ghost.json")}
                autoPlay={true}
                loop
                style={{ width: 180, height: 180, transform: [{ scale: 1.5 }] }}
              />
              <Text style={styles.emptyText}>Chưa Có Lịch Sử</Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F8FAFC",
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    minWidth: 80,
    marginLeft: -8,
  },
  backText: {
    ...Typography.bodyLarge,
    color: "#F59E0B",
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  headerRight: {
    minWidth: 80,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  avatarEmoji: {
    fontSize: 40,
  },
  kidName: {
    ...Typography.h3,
    color: Colors.parent.text,
    marginBottom: 8,
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pointsNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.parent.secondary,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 40,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    position: "relative",
    gap: 8,
  },
  actionText: {
    ...Typography.bodyMedium,
    color: Colors.parent.primary,
    fontWeight: "500",
  },
  diamondBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    backgroundColor: "#FFF",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  diamondImg: {
    width: 12,
    height: 12,
  },
  historySection: {
    flex: 1,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    marginBottom: 24,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    gap: 16,
  },
  hourglassImg: {
    width: 80,
    height: 80,
    opacity: 0.8,
  },
  emptyText: {
    ...Typography.bodyMedium,
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
  },
});
