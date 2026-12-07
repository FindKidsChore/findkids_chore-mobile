import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
} from "react-native";
import LottieView from "lottie-react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { getLanguage } from "../../i18n/locale";
import * as Haptics from "expo-haptics";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface KidRewardDetailModalProps {
  visible: boolean;
  onClose: () => void;
  name?: string;
  iconUrl?: string | null;
  points?: number;
  isVoiceOverEnabled?: boolean;
}

export function KidRewardDetailModal({
  visible,
  onClose,
  name,
  iconUrl,
  points,
  isVoiceOverEnabled = false,
}: KidRewardDetailModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Close Button */}
        <TouchableOpacity
          style={[styles.closeButton, { top: Math.max(insets.top, 16) + 16 }]}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={24} color="#1E293B" />
        </TouchableOpacity>

        {/* Lottie Background */}
        <View style={styles.lottieContainer} pointerEvents="none">
          <LottieView
            source={require("../../../assets/lottie/reward-light-effect.json")}
            autoPlay
            loop
            style={styles.lottie}
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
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
                size={56}
                color={Colors.parent.primary}
              />
            )}
          </View>

          <View style={styles.nameRow}>
            <Text style={styles.nameText}>{name}</Text>
            {isVoiceOverEnabled && (
              <TouchableOpacity
                style={styles.speakerButton}
                activeOpacity={0.6}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  try {
                    if (name) Speech.speak(name, { language: getLanguage() });
                  } catch (e) {
                    console.log("Speech trigger error:", e);
                  }
                }}
              >
                <Ionicons name="volume-high" size={28} color="#F97316" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.pointsContainer}>
            <Text style={styles.pointsText}>{points}</Text>
            <LottieView
              source={require("../../../assets/lottie/star.json")}
              autoPlay
              loop={false}
              style={{ width: 32, height: 32, transform: [{ scale: 2 }] }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.parent.primary, // Green color
    alignItems: "center",
    justifyContent: "center",
  },
  closeButton: {
    position: "absolute",
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  lottieContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  lottie: {
    width: 600,
    height: 600,
  },
  content: {
    alignItems: "center",
    zIndex: 2,
  },
  iconCircle: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 24,
  },
  icon: {
    width: 88,
    height: 88,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  nameText: {
    ...Typography.h2,
    color: "#000000",
    fontSize: 24,
    fontWeight: "700",
  },
  speakerButton: {
    paddingLeft: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsText: {
    ...Typography.h2,
    color: "#F97316", // Orange color
    fontSize: 24,
    fontWeight: "bold",
  },
});
