import { View, Text, StyleSheet, Image, ActivityIndicator } from "react-native";
import { CandyCard } from "../ui/CandyCard";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Ionicons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import * as Speech from "expo-speech";
import { getLanguage } from "../../i18n/locale";
import * as Haptics from "expo-haptics";
import { useCallback, useRef } from "react";
import { useFocusEffect } from "expo-router";

interface RewardCardProps {
  id: string;
  name: string;
  iconUrl?: string | null;
  price: number;
  onRedeem?: () => void;
  isRedeeming?: boolean;
  showRedeemButton?: boolean;
  buttonText?: string;
  onPress?: () => void;
  disabled?: boolean;
  statusTag?: string;
  isVoiceOverEnabled?: boolean;
}

export function RewardCard({
  id,
  name,
  iconUrl,
  price,
  onRedeem,
  isRedeeming = false,
  showRedeemButton = false,
  buttonText = "Đổi thưởng",
  onPress,
  disabled = false,
  statusTag,
  isVoiceOverEnabled = false,
}: RewardCardProps) {
  const lottieRef = useRef<LottieView>(null);

  useFocusEffect(
    useCallback(() => {
      if (lottieRef.current) {
        lottieRef.current.reset();
        lottieRef.current.play();
      }
    }, []),
  );
  const content = (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <CandyCard style={styles.card}>
          {/* Left: Icon Container */}
          <View style={styles.iconContainer}>
            {iconUrl ? (
              <Image
                source={{ uri: iconUrl }}
                style={styles.icon}
                resizeMode="contain"
              />
            ) : (
              <Ionicons
                name="gift-outline"
                size={32}
                color={Colors.light.primary}
              />
            )}
          </View>

          {/* Middle: Details */}
          <View style={styles.details}>
            <Text style={styles.name} numberOfLines={2}>
              {name}
            </Text>
            {statusTag ? (
              <View style={[styles.redeemBtn, { backgroundColor: "#F1F5F9" }]}>
                <Text style={[styles.redeemBtnText, { color: "#64748B" }]}>
                  {statusTag}
                </Text>
              </View>
            ) : (
              showRedeemButton && (
                <TouchableOpacity
                  style={[
                    styles.redeemBtn,
                    (isRedeeming || disabled) && styles.redeemBtnDisabled,
                  ]}
                  onPress={onRedeem}
                  disabled={isRedeeming || disabled}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`${buttonText}: ${name}`}
                  accessibilityState={{
                    disabled: isRedeeming || disabled,
                    busy: isRedeeming,
                  }}
                >
                  {isRedeeming ? (
                    <ActivityIndicator size="small" color="#F97316" />
                  ) : (
                    <Text
                      style={[
                        styles.redeemBtnText,
                        disabled && styles.unavailableText,
                      ]}
                    >
                      {buttonText}
                    </Text>
                  )}
                </TouchableOpacity>
              )
            )}
          </View>

          {/* Right: Price */}
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>{price}</Text>
            <LottieView
              ref={lottieRef}
              source={require("../../../assets/lottie/star.json")}
              autoPlay
              loop={false}
              style={{ width: 32, height: 32, transform: [{ scale: 2 }] }}
            />
          </View>
        </CandyCard>
      </View>

      {isVoiceOverEnabled && (
        <TouchableOpacity
          style={styles.speakerButton}
          activeOpacity={0.6}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            try {
              Speech.speak(name, { language: getLanguage() });
            } catch (e) {
              console.log("Speech trigger error:", e);
            }
          }}
        >
          <Ionicons name="volume-high" size={28} color="#F97316" />
        </TouchableOpacity>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity haptic={false} activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingVertical: 16, // Override CandyCard padding if needed
    backgroundColor: "#FFFFFF",
    shadowOpacity: 0, // Removed shadow as requested
    elevation: 0,
  },
  speakerButton: {
    paddingLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: "#F3F4F6", // Light gray like Image 1
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  icon: {
    width: 40,
    height: 40,
  },
  details: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },
  name: {
    ...Typography.bodyMedium,
    color: "#0F172A",
    fontWeight: "400",
    marginBottom: 8,
  },
  redeemBtn: {
    minHeight: 44,
    justifyContent: "center",
    backgroundColor: "#FFEDD5", // Light orange matching Image 1
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: "flex-start", // Fit to text
  },
  redeemBtnDisabled: {
    backgroundColor: "#F1F5F9",
  },
  redeemBtnText: {
    ...Typography.bodySmall,
    color: "#C2410C",
    fontWeight: "bold",
  },
  unavailableText: {
    color: "#64748B",
  },
  pointsBadge: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: 16,
  },
  pointsText: {
    ...Typography.bodyLarge,
    color: "#F59E0B",
    fontWeight: "bold",
  },
});
